import { describe, expect, it } from "vitest";
import { parseCommandArgs, splitByWidth } from "../src/utils/text.js";

describe("splitByWidth", () => {
	it("returns the original string if it fits within maxWidth", () => {
		expect(splitByWidth("hello", 10)).toEqual(["hello"]);
	});

	it("splits a long string into chunks of maxWidth", () => {
		expect(splitByWidth("abcdefgh", 3)).toEqual(["abc", "def", "gh"]);
	});
});

describe("parseCommandArgs", () => {
	it("splits a simple command into arguments", () => {
		expect(parseCommandArgs("SET mykey 123")).toEqual(["SET", "mykey", "123"]);
	});

	it("keeps double-quoted strings as a single argument", () => {
		expect(parseCommandArgs('SET user:1 "John Doe"')).toEqual([
			"SET",
			"user:1",
			"John Doe",
		]);
	});

	it("keeps single-quoted JSON strings as a single argument", () => {
		expect(
			parseCommandArgs(
				'PUBLISH user:42:progress \'{"event":"word_mastered"}\'',
			),
		).toEqual(["PUBLISH", "user:42:progress", '{"event":"word_mastered"}']);
	});
});
