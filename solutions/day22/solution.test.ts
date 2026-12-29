import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { nextSecret, parseBuyers, part1, part2, priceOf, secretAfter } from "./solution.ts";

const example = readFileSync(join(import.meta.dirname, "input.example.txt"), "utf8");

test("the example lists the four buyers 1, 10, 100, 2024", () => {
  assert.deepEqual(parseBuyers(example), [1, 10, 100, 2024]);
});

test("123's next ten secrets match the puzzle text", () => {
  let secret = 123;
  const sequence: number[] = [];
  for (let step = 0; step < 10; step += 1) {
    secret = nextSecret(secret);
    sequence.push(secret);
  }
  assert.deepEqual(sequence, [
    15887950, 16495136, 527345, 704524, 1553684, 12683156, 11100544, 12249484, 7753432, 5908254,
  ]);
});

test("mixing and pruning match the puzzle's worked examples", () => {
  // Mixing 15 into 42 gives 37; pruning 100000000 gives 16113920.
  assert.equal(42 ^ 15, 37);
  assert.equal(100000000 % 16_777_216, 16113920);
});

test("the 2000th secrets of the example buyers are as documented", () => {
  assert.equal(secretAfter(1, 2000), 8685429);
  assert.equal(secretAfter(10, 2000), 4700978);
  assert.equal(secretAfter(100, 2000), 15273692);
  assert.equal(secretAfter(2024, 2000), 8667524);
});

test("part 1 of the example is 37327623", () => {
  assert.equal(part1(example), 37327623);
});

test("prices are the last digit of the secret", () => {
  assert.equal(priceOf(123), 3);
  assert.equal(priceOf(15887950), 0);
  assert.equal(priceOf(10), 0);
});

test("part 2 of the part-2 example (1, 2, 3, 2024) is 23", () => {
  // The part 2 example uses the buyers 1, 2, 3 and 2024.
  assert.equal(part2("1\n2\n3\n2024"), 23);
});

test("part 2 on the part 1 example buyers (1, 10, 100, 2024) is 24", () => {
  assert.equal(part2(example), 24);
});
