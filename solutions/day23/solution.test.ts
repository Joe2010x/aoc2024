import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { hasT, largestClique, parseNetwork, part1, part2, triangles } from "./solution.ts";

const example = readFileSync(join(import.meta.dirname, "input.example.txt"), "utf8");

test("the example network has the documented edges", () => {
  const network = parseNetwork(example);
  assert.equal(network.computers.length, 16);
  assert.equal(network.neighbours.get("kh")?.has("tc"), true);
  assert.equal(network.neighbours.get("tc")?.has("kh"), true);
  assert.equal(network.neighbours.get("kh")?.size, 4);
});

test("the example has the 12 documented triples", () => {
  const names = triangles(parseNetwork(example)).map((triple) => triple.join(","));
  assert.deepEqual(names, [
    "aq,cg,yn",
    "aq,vc,wq",
    "co,de,ka",
    "co,de,ta",
    "co,ka,ta",
    "de,ka,ta",
    "kh,qp,ub",
    "qp,td,wh",
    "tb,vc,wq",
    "tc,td,wh",
    "td,wh,yn",
    "ub,vc,wq",
  ]);
});

test("part 1 of the example is 7", () => {
  assert.equal(part1(example), 7);
});

test("hasT only looks at the first letter", () => {
  assert.equal(hasT(["co", "de", "ta"]), true);
  assert.equal(hasT(["aq", "cg", "yn"]), false);
  assert.equal(hasT(["tb", "vc", "wq"]), true);
});

test("the largest LAN in the example is co,de,ka,ta", () => {
  assert.deepEqual(largestClique(parseNetwork(example)), ["co", "de", "ka", "ta"]);
});

test("part 2 of the example is co,de,ka,ta", () => {
  assert.equal(part2(example), "co,de,ka,ta");
});

test("a single edge is the largest LAN in a two-computer network", () => {
  assert.equal(part2("ab-cd"), "ab,cd");
});

test("malformed connections are rejected", () => {
  assert.throws(() => parseNetwork("ab_cd"), /cannot parse connection/);
});
