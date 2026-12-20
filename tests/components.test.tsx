import { render } from "ink-testing-library";
import { describe, expect, it, vi } from "vitest";
import { CommandOutput } from "../src/components/CommandOutput.js";
import { CommandPrompt } from "../src/components/CommandPrompt.js";

const tick = () => new Promise((resolve) => setTimeout(resolve, 10));

describe("CommandPrompt", () => {
	it("types text and calls onExecute when Enter is pressed", async () => {
		const onExecute = vi.fn();
		const { stdin, lastFrame } = render(
			<CommandPrompt onExecute={onExecute} />,
		);

		stdin.write("PING");
		await tick();
		expect(lastFrame()).toContain("PING");

		stdin.write("\r");
		await tick();
		expect(onExecute).toHaveBeenCalledWith("PING");
	});

	it('ignores Ctrl shortcuts (e.g. Ctrl+W does not type "w")', async () => {
		const onExecute = vi.fn();
		const { stdin, lastFrame } = render(
			<CommandPrompt onExecute={onExecute} />,
		);

		stdin.write("\x17");
		await tick();
		expect(lastFrame()).not.toContain("garnet> w");
	});

	it("autocompletes command when Tab is pressed", async () => {
		const onExecute = vi.fn();
		const { stdin, lastFrame } = render(
			<CommandPrompt onExecute={onExecute} />,
		);

		stdin.write("hgeta");
		await tick();
		stdin.write("\t");
		await tick();

		expect(lastFrame()).toContain("HGETALL ");
	});
});

describe("CommandOutput", () => {
	it("truncates older lines when output exceeds panel height", () => {
		const entries = [
			{ id: 1, command: "KEYS *", output: "line1\nline2\nline3\nline4\nline5" },
		];

		const { lastFrame } = render(
			<CommandOutput
				entries={entries}
				height={6}
				columns={50}
				wrapLines={false}
			/>,
		);

		const frame = lastFrame() ?? "";
		expect(frame).not.toContain("> KEYS *");
		expect(frame).not.toContain("line1");
		expect(frame).toContain("line3");
		expect(frame).toContain("line5");
	});
});
