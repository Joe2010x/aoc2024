import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { evaluate, parseCircuit, part1, part2, swappedWires, zNumber } from "./solution.ts";

const example = readFileSync(join(import.meta.dirname, "input.example.txt"), "utf8");

test("the small example parses six wires and three gates", () => {
  const circuit = parseCircuit(example);
  assert.equal(circuit.values.size, 6);
  assert.equal(circuit.gates.length, 3);
  assert.deepEqual(circuit.gates[0], { a: "x00", op: "AND", b: "y00", out: "z00" });
});

test("part 1 of the small example is 4", () => {
  assert.equal(part1(example), 4n);
});

test("the larger example outputs 2024", () => {
  const larger = `x00: 1
x01: 0
x02: 1
x03: 1
x04: 0
y00: 1
y01: 1
y02: 1
y03: 1
y04: 1

ntg XOR fgs -> mjb
y02 OR x01 -> tnw
kwq OR kpj -> z05
x00 OR x03 -> fst
tgd XOR rvg -> z01
vdt OR tnw -> bfw
bfw AND frj -> z10
ffh OR nrd -> bqk
y00 AND y03 -> djm
y03 OR y00 -> psh
bqk OR frj -> z08
tnw OR fst -> frj
gnj AND tgd -> z11
bfw XOR mjb -> z00
x03 OR x00 -> vdt
gnj AND wpb -> z02
x04 AND y00 -> kjc
djm OR pbm -> qhw
nrd AND vdt -> hwm
kjc AND fst -> rvg
y04 OR y02 -> fgs
y01 AND x02 -> pbm
ntg OR kjc -> kwq
psh XOR fgs -> tgd
qhw XOR tgd -> z09
pbm OR djm -> kpj
x03 XOR y03 -> ffh
x00 XOR y04 -> ntg
bfw OR bqk -> z06
nrd XOR fgs -> wpb
frj XOR qhw -> z04
bqk OR frj -> z07
y03 OR x01 -> nrd
hwm AND bqk -> z03
tgd XOR rvg -> z12
tnw OR pbm -> gnj`;
  assert.equal(part1(larger), 2024n);
});

test("evaluate resolves gates that wait for their inputs", () => {
  const circuit = parseCircuit("a: 1\nb: 1\n\nc AND b -> out\na OR x -> z00\na AND b -> c");
  const values = evaluate(circuit);
  assert.equal(values.get("c"), 1);
  assert.equal(values.get("out"), 1);
});

test("zNumber reads z00 as the least significant bit", () => {
  const values = new Map([
    ["z00", 0],
    ["z01", 1],
    ["z02", 0],
  ]);
  assert.equal(zNumber(values), 2n);
});

/** A correct 4-bit ripple-carry adder as a gate list. */
function adderGates(): Array<[string, string, string, string]> {
  const gates: Array<[string, string, string, string]> = [];
  gates.push(["XOR", "x00", "y00", "z00"], ["AND", "x00", "y00", "c01"]);
  for (let bit = 1; bit < 4; bit += 1) {
    const s = String(bit).padStart(2, "0");
    const next = String(bit + 1).padStart(2, "0");
    gates.push(
      ["XOR", `x${s}`, `y${s}`, `s${s}`],
      ["XOR", `s${s}`, `c${s}`, `z${s}`],
      ["AND", `x${s}`, `y${s}`, `a${s}`],
      ["AND", `s${s}`, `c${s}`, `b${s}`],
      ["OR", `a${s}`, `b${s}`, `c${next}`],
    );
  }
  return gates;
}

function adderInput(gates: Array<[string, string, string, string]>): string {
  const lines = ["x00: 0", "x01: 0", "x02: 0", "x03: 0", "y00: 0", "y01: 0", "y02: 0", "y03: 0", ""];
  for (const [op, a, b, out] of gates) lines.push(`${a} ${op} ${b} -> ${out}`);
  return lines.join("\n");
}

test("a correct adder needs no swaps", () => {
  assert.equal(part2(adderInput(adderGates())), "");
});

test("swapping two output wires is detected", () => {
  const gates = adderGates();
  const first = gates.find((gate) => gate[3] === "z01")!;
  const second = gates.find((gate) => gate[3] === "z02")!;
  [first[3], second[3]] = [second[3], first[3]];
  assert.equal(swappedWires(adderInput(gates)), "z01,z02");
});

test("a correct 4-bit adder really computes x + y", () => {
  // 3 + 5 = 8: bit 0 = 1+1 = 0 carry 1, bit 1 = 1+0+1 = 0 carry 1,
  // bit 2 = 0+1+1 = 0 carry 1, bit 3 = 1.
  const lines = ["x00: 1", "x01: 1", "x02: 0", "x03: 0", "y00: 1", "y01: 0", "y02: 1", "y03: 0", ""];
  for (const [op, a, b, out] of adderGates()) lines.push(`${a} ${op} ${b} -> ${out}`);
  assert.equal(part1(lines.join("\n")), 8n);
});
