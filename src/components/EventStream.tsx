import { Box, Text } from "ink";
import type { FC } from "react";

export interface PubSubEvent {
	id: number;
	time: string;
	channel: string;
	message: string;
}

interface EventStreamProps {
	events: PubSubEvent[];
	pattern: string;
	paused: boolean;
	height: number;
	columns: number;
	wrapLines: boolean;
}

function splitByWidth(text: string, maxWidth: number): string[] {
	if (maxWidth <= 1 || text.length <= maxWidth) return [text];
	const chunks: string[] = [];
	for (let i = 0; i < text.length; i += maxWidth) {
		chunks.push(text.slice(i, i + maxWidth));
	}
	return chunks;
}

export const EventStream: FC<EventStreamProps> = ({
	events,
	pattern,
	paused,
	height,
	columns,
	wrapLines,
}) => {
	const maxLines = Math.max(1, height - 3);
	const innerWidth = Math.max(10, columns - 4);

	const allLines: {
		key: string;
		time?: string;
		channel?: string;
		text: string;
	}[] = [];

	for (const ev of events) {
		const prefix = `[${ev.time}] ${ev.channel}: `;
		if (!wrapLines) {
			allLines.push({
				key: `${ev.id}-0`,
				time: ev.time,
				channel: ev.channel,
				text: ev.message,
			});
		} else {
			const fullText = prefix + ev.message;
			const chunks = splitByWidth(fullText, innerWidth);
			chunks.forEach((chunk, idx) => {
				allLines.push({
					key: `${ev.id}-${idx}`,
					text: chunk,
				});
			});
		}
	}

	const visibleLines = allLines.slice(-maxLines);

	return (
		<Box
			flexDirection="column"
			borderStyle="round"
			borderColor={paused ? "yellow" : "cyan"}
			height={height}
			paddingX={1}
			overflowY="hidden"
		>
			<Box justifyContent="space-between">
				<Text color={paused ? "yellow" : "cyan"} bold>
					PSUBSCRIBE ({pattern})
				</Text>
				<Text color={paused ? "yellow" : "gray"}>
					{paused
						? "[PAUSED — Ctrl+P to resume]"
						: "[Ctrl+P pause | Ctrl+L clear]"}
				</Text>
			</Box>

			{visibleLines.length === 0 ? (
				<Text color="gray" italic>
					Waiting for incoming events...
				</Text>
			) : (
				visibleLines.map((line) =>
					line.time ? (
						<Text key={line.key} wrap="truncate-end">
							<Text color="gray">[{line.time}] </Text>
							<Text color="cyan">{line.channel}: </Text>
							<Text>{line.text}</Text>
						</Text>
					) : (
						<Text key={line.key} wrap="truncate-end">
							{line.text}
						</Text>
					),
				)
			)}
		</Box>
	);
};
