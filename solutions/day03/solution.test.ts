import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { execute, parseInstructions, part1, part2 } from "./solution.ts";

const example = readFileSync(join(import.meta.dirname, "input.example.txt"), "utf8");

test("only well-formed mul instructions are found in the example", () => {
  const instructions = parseInstructions(example);
  assert.deepEqual(instructions, [
    { kind: "mul", x: 2, y: 4 },
    { kind: "mul", x: 5, y: 5 },
    { kind: "mul", x: 11, y: 8 },
    { kind: "mul", x: 8, y: 5 },
  ]);
});

test("part 1 of the example is 161", () => {
  assert.equal(part1(example), 161);
});

test("the do/don't toggles are parsed in order", () => {
  const instructions = parseInstructions("do()mul(1,2)don't()mul(3,4)");
  assert.deepEqual(instructions, [
    { kind: "do" },
    { kind: "mul", x: 1, y: 2 },
    { kind: "dont" },
    { kind: "mul", x: 3, y: 4 },
  ]);
});

test("part 2 ignores mul instructions while disabled", () => {
  assert.equal(part2("mul(1,2)don't()mul(3,4)do()mul(5,6)"), 2 + 30);
  assert.equal(part2("don't()mul(1,2)"), 0);
  assert.equal(part2("mul(1,2)"), 2);
});

test("execute respects toggles only when asked to", () => {
  const instructions = parseInstructions("mul(1,2)don't()mul(3,4)do()mul(5,6)");
  assert.equal(execute(instructions, false), 2 + 12 + 30);
  assert.equal(execute(instructions, true), 2 + 30);
});

test("malformed instructions and out-of-range numbers are ignored", () => {
  assert.equal(part1("mul(4* mul(6,9! ?(12,34) mul ( 2 , 4 )"), 0);
  assert.equal(part1("mul(1234,5)mul(1,2)"), 2);
  assert.equal(part1("mul(0,0)mul(100,3)"), 300);
});

test("part 1 tolerates CRLF and multiple lines", () => {
  assert.equal(part1("mul(1,2)\r\nmul(3,4)\r\n"), 2 + 12);
});
