import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { isOrdered, middlePage, orderUpdate, parseQueue, part1, part2 } from "./solution.ts";

const example = readFileSync(join(import.meta.dirname, "input.example.txt"), "utf8");

test("the example parses 21 rules and 6 updates", () => {
  const { after, updates } = parseQueue(example);
  assert.equal([...after.values()].reduce((total, set) => total + set.size, 0), 21);
  assert.equal(updates.length, 6);
  assert.deepEqual(updates[0], [75, 47, 61, 53, 29]);
});

test("updates are classified as the puzzle text explains", () => {
  const { after, updates } = parseQueue(example);
  assert.deepEqual(
    updates.map((update) => isOrdered(update, after)),
    [true, true, true, false, false, false],
  );
});

test("part 1 of the example is 143", () => {
  assert.equal(part1(example), 143);
});

test("middle pages are taken from correctly ordered updates", () => {
  const { after, updates } = parseQueue(example);
  const ordered = updates.filter((update) => isOrdered(update, after));
  assert.deepEqual(ordered.map(middlePage), [61, 53, 29]);
});

test("reordering produces a valid order with the same pages", () => {
  const { after, updates } = parseQueue(example);
  const broken = [updates[3], updates[4], updates[5]];
  for (const update of broken) {
    const fixed = orderUpdate(update, after);
    assert.equal(isOrdered(fixed, after), true);
    assert.deepEqual([...fixed].sort((a, b) => a - b), [...update].sort((a, b) => a - b));
  }
});

test("the three broken updates reorder to middles 47, 29, 47", () => {
  const { after, updates } = parseQueue(example);
  const broken = updates.filter((update) => !isOrdered(update, after));
  assert.deepEqual(broken.map((update) => middlePage(orderUpdate(update, after))), [47, 29, 47]);
});

test("part 2 of the example is 123", () => {
  assert.equal(part2(example), 123);
});

test("a single-page update is ordered and its middle is itself", () => {
  const { after } = parseQueue(example);
  assert.equal(isOrdered([47], after), true);
  assert.equal(middlePage([47]), 47);
});

test("malformed rules are rejected", () => {
  assert.throws(() => parseQueue("47-53\n\n47,53"), /cannot parse ordering rule/);
});
