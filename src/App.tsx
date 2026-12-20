import { Box, Text, useApp, useInput, useStdout } from "ink";
import Redis from "ioredis";
import { type FC, useEffect, useRef, useState } from "react";
import {
	type CommandEntry,
	CommandOutput,
} from "./components/CommandOutput.js";
import { CommandPrompt } from "./components/CommandPrompt.js";
import { EventStream, type PubSubEvent } from "./components/EventStream.js";

interface AppProps {
	host: string;
	port: number;
	password?: string;
	pattern: string;
}

export const App: FC<AppProps> = ({ host, port, password, pattern }) => {
	const { exit } = useApp();
	const { stdout } = useStdout();

	const ttyStdout = stdout as NodeJS.WriteStream & { rows?: number };

	const [rows, setRows] = useState<number>(ttyStdout.rows ?? 28);
	const [columns, setColumns] = useState<number>(ttyStdout.columns ?? 100);
	const [wrapLines, setWrapLines] = useState<boolean>(false);
	const [events, setEvents] = useState<PubSubEvent[]>([]);
	const [history, setHistory] = useState<CommandEntry[]>([]);
	const [paused, setPaused] = useState<boolean>(false);
	const [status, setStatus] = useState<string>(
		`Connecting to ${host}:${port}...`,
	);

	const cmdClientRef = useRef<Redis | null>(null);
	const eventBufferRef = useRef<PubSubEvent[]>([]);
	const idCounterRef = useRef<number>(1);
	const pausedRef = useRef<boolean>(paused);
	pausedRef.current = paused;

	useEffect(() => {
		const onResize = () => {
			setRows(ttyStdout.rows ?? 28);
			setColumns(ttyStdout.columns ?? 100);
		};
		ttyStdout.on("resize", onResize);
		return () => {
			ttyStdout.off("resize", onResize);
		};
	}, [ttyStdout]);

	useInput((input, key) => {
		if (key.ctrl && input === "p") {
			setPaused((prev) => !prev);
		}
		if (key.ctrl && input === "l") {
			setEvents([]);
			setHistory([]);
		}
		if (key.ctrl && input === "w") {
			setWrapLines((prev) => !prev);
		}
	});

	useEffect(() => {
		const options = { host, port, password, lazyConnect: true };
		const cmdClient = new Redis(options);
		const subClient = new Redis(options);
		cmdClientRef.current = cmdClient;

		cmdClient.on("error", (err) => setStatus(`CMD Error: ${err.message}`));
		subClient.on("error", (err) => setStatus(`SUB Error: ${err.message}`));

		Promise.all([cmdClient.connect(), subClient.connect()])
			.then(() => {
				setStatus(`Connected to ${host}:${port}`);
				return subClient.psubscribe(pattern);
			})
			.catch((err: Error) => {
				setStatus(`Connection failed: ${err.message}`);
			});

		subClient.on("pmessage", (_pat, channel, message) => {
			if (pausedRef.current) return;
			eventBufferRef.current.push({
				id: idCounterRef.current++,
				time: new Date().toLocaleTimeString(),
				channel,
				message,
			});
		});

		const flushTimer = setInterval(() => {
			if (eventBufferRef.current.length > 0) {
				const batch = eventBufferRef.current.splice(0);
				setEvents((prev) => [...prev.slice(-100), ...batch]);
			}
		}, 100);

		return () => {
			clearInterval(flushTimer);
			cmdClient.disconnect();
			subClient.disconnect();
		};
	}, [host, port, password, pattern]);

	const handleExecute = async (raw: string): Promise<void> => {
		const trimmed = raw.trim();
		if (!trimmed) return;
		if (trimmed.toLowerCase() === "exit" || trimmed.toLowerCase() === "quit") {
			exit();
			return;
		}

		const args =
			trimmed
				.match(/(?:[^\s"]+|"[^"]*")+/g)
				?.map((a) => a.replace(/^"|"$/g, "")) || [];
		const cmd = args.shift();
		if (!cmd || !cmdClientRef.current) return;

		try {
			const res = await cmdClientRef.current.call(cmd, ...args);
			const formatted =
				res === null
					? "(nil)"
					: typeof res === "object"
						? JSON.stringify(res, null, 2)
						: String(res);

			setHistory((prev) => [
				...prev.slice(-30),
				{ id: idCounterRef.current++, command: trimmed, output: formatted },
			]);
		} catch (err) {
			const message = err instanceof Error ? err.message : String(err);
			setHistory((prev) => [
				...prev.slice(-30),
				{
					id: idCounterRef.current++,
					command: trimmed,
					output: `(error) ${message}`,
					isError: true,
				},
			]);
		}
	};

	const promptHeight = 3;
	const statusHeight = 1;
	const availableHeight = Math.max(10, rows - promptHeight - statusHeight);
	const eventHeight = Math.floor(availableHeight * 0.55);
	const outputHeight = availableHeight - eventHeight;

	return (
		<Box flexDirection="column" height={rows}>
			<EventStream
				events={events}
				pattern={pattern}
				paused={paused}
				height={eventHeight}
				columns={columns}
				wrapLines={wrapLines}
			/>
			<CommandOutput
				entries={history}
				height={outputHeight}
				columns={columns}
				wrapLines={wrapLines}
			/>
			<CommandPrompt onExecute={handleExecute} />
			<Box paddingX={1} justifyContent="space-between">
				<Text color="gray">{status}</Text>
				<Text color="gray">
					Ctrl+W wrap: {wrapLines ? "ON" : "OFF"} | exit / Ctrl+C — quit
				</Text>
			</Box>
		</Box>
	);
};
