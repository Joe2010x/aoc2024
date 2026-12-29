import { normalize } from "../../lib/aoc.ts";

export const meta = {
  day: 24,
  title: "Crossed Wires",
  url: "https://adventofcode.com/2024/day/24",
};

/** A logic gate: its operator, its two input wires and its output wire. */
export interface Gate {
  op: "AND" | "OR" | "XOR";
  a: string;
  b: string;
  out: string;
}

/** The circuit: initial wire values plus the gate list. */
export interface Circuit {
  values: Map<string, number>;
  gates: Gate[];
}

/** Parse the `wire: value` pairs and the `a OP b -> out` gates. */
export function parseCircuit(input: string): Circuit {
  const values = new Map<string, number>();
  const gates: Gate[] = [];

  for (const raw of normalize(input).split("\n")) {
    const line = raw.trim();
    if (!line) continue;

    const valueMatch = /^([a-z0-9]+):\s*([01])$/.exec(line);
    if (valueMatch) {
      values.set(valueMatch[1], Number(valueMatch[2]));
      continue;
    }

    const gateMatch = /^([a-z0-9]+)\s+(AND|OR|XOR)\s+([a-z0-9]+)\s*->\s*([a-z0-9]+)$/.exec(line);
    if (!gateMatch) throw new Error(`cannot parse line: ${JSON.stringify(line)}`);
    gates.push({
      a: gateMatch[1],
      op: gateMatch[2] as Gate["op"],
      b: gateMatch[3],
      out: gateMatch[4],
    });
  }

  return { values, gates };
}

function applyGate(op: Gate["op"], a: number, b: number): number {
  if (op === "AND") return a & b;
  if (op === "OR") return a | b;
  return a ^ b;
}

/**
 * Evaluate every wire. Gates wait for both inputs, so this is a topological
 * evaluation: repeat passes until every gate with known inputs fires.
 */
export function evaluate(circuit: Circuit): Map<string, number> {
  const values = new Map(circuit.values);
  let pending = [...circuit.gates];

  for (;;) {
    const next: Gate[] = [];
    for (const gate of pending) {
      const a = values.get(gate.a);
      const b = values.get(gate.b);
      if (a === undefined || b === undefined) {
        next.push(gate);
        continue;
      }
      values.set(gate.out, applyGate(gate.op, a, b));
    }
    if (next.length === pending.length) break;
    pending = next;
  }

  return values;
}

/** The decimal number formed by the `z` wires (z00 is the least significant). */
export function zNumber(values: Map<string, number>): bigint {
  const bits = [...values.keys()]
    .filter((wire) => wire.startsWith("z"))
    .sort((a, b) => Number(b.slice(1)) - Number(a.slice(1))); // z… highest first

  let result = 0n;
  for (const wire of bits) {
    result = (result << 1n) | BigInt(values.get(wire) ?? 0);
  }
  return result;
}

/** Part 1: what number do the z wires hold? */
export function part1(input: string): bigint {
  return zNumber(evaluate(parseCircuit(input)));
}

/**
 * The wires that are crossed over: the puzzle promises exactly four pairs of
 * wires have been swapped, and the circuit is a ripple-carry adder for x + y.
 *
 * We walk the adder bit by bit and compare the gates we find against the
 * shape a correct adder must have. Whenever the gate in place is wrong, the
 * two wires involved are recorded and the wiring table is patched so the walk
 * can continue. The result is the sorted, comma-joined list the puzzle asks
 * for.
 */
export function swappedWires(input: string): string {
  const circuit = parseCircuit(input);
  const gates = circuit.gates.map((gate) => ({ ...gate }));
  const outputOf = (gate: Gate): string => gate.out;

  // Index gates by their output wire and by "op + sorted inputs".
  const byOut = new Map(gates.map((gate) => [gate.out, gate]));
  const byInputs = new Map<string, Gate>();
  const inputKey = (op: string, a: string, b: string): string => `${op} ${[a, b].sort().join(" ")}`;
  for (const gate of gates) byInputs.set(inputKey(gate.op, gate.a, gate.b), gate);

  const swapped = new Set<string>();
  const patch = (from: string, to: string): void => {
    const gate = byOut.get(from);
    if (!gate) return;
    byOut.delete(from);
    byOut.set(to, gate);
    gate.out = to;
    byInputs.set(inputKey(gate.op, gate.a, gate.b), gate);
  };

  // Helper: find the gate with the given inputs and operator, or undefined.
  const find = (op: Gate["op"], a: string, b: string): Gate | undefined =>
    byInputs.get(inputKey(op, a, b));

  const bitCount = [...byOut.keys()]
    .filter((wire) => wire.startsWith("z"))
    .reduce((max, wire) => Math.max(max, Number(wire.slice(1))), 0);

  let carry: string | undefined;

  for (let bit = 0; bit <= bitCount; bit += 1) {
    const suffix = String(bit).padStart(2, "0");

    if (bit === 0) {
      // z00 = x00 XOR y00; carry into bit 1 is x00 AND y00.
      const xor = find("XOR", "x00", "y00");
      const and = find("AND", "x00", "y00");
      const z00 = byOut.get("z00");
      if (xor && z00 && xor !== z00) {
        swapped.add("z00");
        swapped.add(outputOf(xor));
      }
      carry = and ? and.out : undefined;
      continue;
    }

    if (bit === bitCount) {
      // The top z wire is just the carry out of the last bit.
      if (byOut.get(`z${suffix}`) === undefined) break;
      break;
    }

    // s = x_i XOR y_i
    let sum = find("XOR", `x${suffix}`, `y${suffix}`);
    if (!sum) throw new Error(`no XOR for bit ${suffix}`);
    if (carry === undefined) break;

    // z_i = s XOR carry
    const expectedZ = find("XOR", sum.out, carry);
    const zWire = byOut.get(`z${suffix}`);
    if (!zWire) break;
    if (expectedZ && expectedZ !== zWire) {
      swapped.add(`z${suffix}`);
      swapped.add(outputOf(expectedZ));
      patch(`z${suffix}`, "swap-temp");
      patch(outputOf(expectedZ), `z${suffix}`);
      patch("swap-temp", outputOf(expectedZ));
    }

    // carry out = (x_i AND y_i) OR (s AND carry)
    const pair = find("AND", `x${suffix}`, `y${suffix}`);
    const pairWithCarry = find("AND", sum.out, carry);
    const carryOut = pair && pairWithCarry ? find("OR", pair.out, pairWithCarry.out) : undefined;
    if (!pair || !pairWithCarry || !carryOut) throw new Error(`cannot trace carry out of bit ${suffix}`);
    carry = carryOut.out;
  }

  return [...swapped].sort().join(",");
}

/** Part 2: the wires that must be swapped (sorted, comma joined). */
export function part2(input: string): string {
  return swappedWires(input);
}
