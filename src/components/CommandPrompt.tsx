import { Box, Text, useInput } from "ink";
import { type FC, useState } from "react";

const REDIS_COMMANDS: string[] = [
	"GET",
	"SET",
	"DEL",
	"EXISTS",
	"EXPIRE",
	"TTL",
	"KEYS",
	"SCAN",
	"HGET",
	"HSET",
	"HGETALL",
	"HDEL",
	"LPUSH",
	"RPUSH",
	"LRANGE",
	"SADD",
	"SMEMBERS",
	"PUBLISH",
	"PSUBSCRIBE",
	"INFO",
	"PING",
];

interface CommandPromptProps {
	onExecute: (command: string) => void | Promise<void>;
}

export const CommandPrompt: FC<CommandPromptProps> = ({ onExecute }) => {
	const [value, setValue] = useState<string>("");
	const [cursor, setCursor] = useState<number>(0);
	const [history, setHistory] = useState<string[]>([]);
	const [historyIndex, setHistoryIndex] = useState<number>(-1);

	const trimmedStart = value.trimStart();
	const suggestion =
		trimmedStart.length > 0 && !trimmedStart.includes(" ")
			? REDIS_COMMANDS.find(
					(cmd) =>
						cmd.startsWith(trimmedStart.toUpperCase()) &&
						cmd !== trimmedStart.toUpperCase(),
				)
			: undefined;

	useInput((input, key) => {
		if (key.ctrl || key.meta) {
			return;
		}

		if (key.return) {
			const cmd = value.trim();
			if (cmd) {
				setHistory((prev) =>
					prev[0] === cmd ? prev : [cmd, ...prev.slice(0, 49)],
				);
			}
			setHistoryIndex(-1);
			setValue("");
			setCursor(0);
			onExecute(value);
			return;
		}

		if (key.tab && suggestion) {
			const completed = `${suggestion} `;
			setValue(completed);
			setCursor(completed.length);
			return;
		}

		if (key.upArrow) {
			if (history.length > 0) {
				const nextIndex = Math.min(historyIndex + 1, history.length - 1);
				setHistoryIndex(nextIndex);
				const historicCmd = history[nextIndex];
				setValue(historicCmd);
				setCursor(historicCmd.length);
			}
			return;
		}

		if (key.downArrow) {
			if (historyIndex > 0) {
				const nextIndex = historyIndex - 1;
				setHistoryIndex(nextIndex);
				const historicCmd = history[nextIndex];
				setValue(historicCmd);
				setCursor(historicCmd.length);
			} else if (historyIndex === 0) {
				setHistoryIndex(-1);
				setValue("");
				setCursor(0);
			}
			return;
		}

		if (key.leftArrow) {
			setCursor((prev) => Math.max(0, prev - 1));
			return;
		}
		if (key.rightArrow) {
			setCursor((prev) => Math.min(value.length, prev + 1));
			return;
		}

		if (key.backspace || (key.delete && input === "\x7f")) {
			if (cursor > 0) {
				setValue((prev) => prev.slice(0, cursor - 1) + prev.slice(cursor));
				setCursor((prev) => prev - 1);
			}
			return;
		}

		if (key.delete) {
			if (cursor < value.length) {
				setValue((prev) => prev.slice(0, cursor) + prev.slice(cursor + 1));
			}
			return;
		}

		if (input) {
			const cleanInput = input.replace(/[\r\n]+/g, " ");
			setValue(
				(prev) => prev.slice(0, cursor) + cleanInput + prev.slice(cursor),
			);
			setCursor((prev) => prev + cleanInput.length);
		}
	});

	const beforeCursor = value.slice(0, cursor);
	const atCursor = value[cursor] ?? " ";
	const afterCursor = value.slice(cursor + 1);
	const ghostText = suggestion ? suggestion.slice(trimmedStart.length) : "";

	return (
		<Box borderStyle="round" borderColor="yellow" paddingX={1}>
			<Text color="yellow">garnet&gt; </Text>
			{value.length === 0 ? (
				<Text>
					<Text inverse> </Text>
					<Text color="gray">
						Enter command (Tab — autocomplete, ↑/↓ — history)...
					</Text>
				</Text>
			) : (
				<Text>
					{beforeCursor}
					<Text inverse>{atCursor}</Text>
					{afterCursor}
					{ghostText && <Text color="gray">{ghostText}</Text>}
				</Text>
			)}
		</Box>
	);
};
