import { Box, Text } from "ink";
import type { FC } from "react";
import { splitByWidth } from "../utils/text";

export interface CommandEntry {
	id: number;
	command: string;
	output: string;
	isError?: boolean;
}

interface CommandOutputProps {
	entries: CommandEntry[];
	height: number;
	columns: number;
	wrapLines: boolean;
}

interface RenderedLine {
	key: string;
	text: string;
	color: "yellow" | "red" | "white";
}

export const CommandOutput: FC<CommandOutputProps> = ({
	entries,
	height,
	columns,
	wrapLines,
}) => {
	const maxLines = Math.max(1, height - 3);
	const innerWidth = Math.max(10, columns - 4);

	const allLines: RenderedLine[] = [];
	for (const entry of entries) {
		allLines.push({
			key: `${entry.id}-cmd`,
			text: `> ${entry.command}`,
			color: "yellow",
		});

		const rawLines = entry.output.split("\n");
		rawLines.forEach((rawLine, lineIdx) => {
			const chunks = wrapLines ? splitByWidth(rawLine, innerWidth) : [rawLine];
			chunks.forEach((chunk, chunkIdx) => {
				allLines.push({
					key: `${entry.id}-out-${lineIdx}-${chunkIdx}`,
					text: chunk,
					color: entry.isError ? "red" : "white",
				});
			});
		});
	}

	const visibleLines = allLines.slice(-maxLines);

	return (
		<Box
			flexDirection="column"
			borderStyle="round"
			borderColor="green"
			height={height}
			paddingX={1}
			overflowY="hidden"
		>
			<Text color="green" bold>
				Command Output
			</Text>

			{visibleLines.length === 0 ? (
				<Text color="gray" italic>
					Enter a command below (e.g. SET test 123, GET test, KEYS *)
				</Text>
			) : (
				visibleLines.map((line) => (
					<Text key={line.key} color={line.color} wrap="truncate-end">
						{line.text}
					</Text>
				))
			)}
		</Box>
	);
};
