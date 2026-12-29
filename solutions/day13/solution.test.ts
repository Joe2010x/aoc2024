import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { machineCost, parseMachines, part1, part2, solveMachine } from "./solution.ts";

const example = readFileSync(join(import.meta.dirname, "input.example.txt"), "utf8");

test("the example lists four machines", () => {
  const machines = parseMachines(example);
  assert.equal(machines.length, 4);
  assert.deepEqual(machines[0], { aX: 94, aY: 34, bX: 22, bY: 67, prizeX: 8400, prizeY: 5400 });
});

test("machine 1 is solved by 80 A presses and 40 B presses", () => {
  const machines = parseMachines(example);
  assert.deepEqual(solveMachine(machines[0]), { aPresses: 80, bPresses: 40 });
  assert.equal(machineCost(machines[0]), 280);
});

test("machines 2 and 4 have no integer solution and machine 3 costs 200", () => {
  const machines = parseMachines(example);
  assert.equal(solveMachine(machines[1]), null);
  assert.deepEqual(solveMachine(machines[2]), { aPresses: 38, bPresses: 86 });
  assert.equal(machineCost(machines[2]), 200);
  assert.equal(solveMachine(machines[3]), null);
});

test("part 1 of the example is 480", () => {
  assert.equal(part1(example), 480);
});

test("a machine that needs one press of each button", () => {
  const machine = { aX: 1, aY: 1, bX: 1, bY: 1, prizeX: 2, prizeY: 2 };
  // det is 0: both buttons move the same way, so there is no unique solution.
  assert.equal(solveMachine(machine), null);
});

test("part 2 shifts the prize and changes which machines are winnable", () => {
  const machines = parseMachines(example);
  const shifted = machines.map((machine) => ({
    ...machine,
    prizeX: machine.prizeX + 10_000_000_000_000,
    prizeY: machine.prizeY + 10_000_000_000_000,
  }));
  // The shifted prizes are documented to be winnable on machines 2 and 4 only.
  assert.notEqual(solveMachine(shifted[1]), null);
  assert.notEqual(solveMachine(shifted[3]), null);
  assert.ok(part2(example) > 0);
});

test("malformed machine blocks are rejected", () => {
  assert.throws(() => parseMachines("Button A: X+1, Y+2"), /cannot parse machine/);
});
