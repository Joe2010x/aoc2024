import { normalize } from "../../lib/aoc.ts";

export const meta = {
  day: 23,
  title: "LAN Party",
  url: "https://adventofcode.com/2024/day/23",
};

/** The network: a set of computer names and a neighbour lookup. */
export interface Network {
  computers: string[];
  neighbours: Map<string, Set<string>>;
}

/** Parse `a-b` connection lines into an undirected adjacency map. */
export function parseNetwork(input: string): Network {
  const neighbours = new Map<string, Set<string>>();

  const addEdge = (a: string, b: string): void => {
    if (!neighbours.has(a)) neighbours.set(a, new Set());
    if (!neighbours.has(b)) neighbours.set(b, new Set());
    neighbours.get(a)!.add(b);
    neighbours.get(b)!.add(a);
  };

  for (const raw of normalize(input).split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const match = /^([a-z]+)-([a-z]+)$/.exec(line);
    if (!match) throw new Error(`cannot parse connection: ${JSON.stringify(line)}`);
    addEdge(match[1], match[2]);
  }

  return { computers: [...neighbours.keys()], neighbours };
}

/**
 * Every set of three mutually connected computers. Sorted names make each
 * triple appear once: a < b < c, checking that the three edges exist.
 */
export function triangles(network: Network): string[][] {
  const { computers, neighbours } = network;
  const sorted = [...computers].sort();
  const found: string[][] = [];

  for (let first = 0; first < sorted.length; first += 1) {
    const a = sorted[first];
    const aNeighbours = neighbours.get(a)!;
    for (let second = first + 1; second < sorted.length; second += 1) {
      const b = sorted[second];
      if (!aNeighbours.has(b)) continue;
      for (let third = second + 1; third < sorted.length; third += 1) {
        const c = sorted[third];
        if (aNeighbours.has(c) && neighbours.get(b)!.has(c)) found.push([a, b, c]);
      }
    }
  }

  return found;
}

/** Does the triple contain a computer whose name starts with `t`? */
export function hasT(triple: string[]): boolean {
  return triple.some((name) => name.startsWith("t"));
}

/**
 * The largest set of mutually connected computers (maximum clique), via
 * Bron–Kerbosch with pivoting. Returns the names sorted alphabetically.
 */
export function largestClique(network: Network): string[] {
  const { computers, neighbours } = network;
  let best: string[] = [];

  const bronKerbosch = (current: string[], candidates: Set<string>, excluded: Set<string>): void => {
    if (candidates.size === 0 && excluded.size === 0) {
      if (current.length > best.length) best = [...current];
      return;
    }

    // Pivot: the candidate/excluded node with the most neighbours among the
    // candidates, to keep the branching small.
    let pivot = "";
    let pivotCount = -1;
    for (const node of [...candidates, ...excluded]) {
      const nodeNeighbours = neighbours.get(node)!;
      let count = 0;
      for (const candidate of candidates) if (nodeNeighbours.has(candidate)) count += 1;
      if (count > pivotCount) {
        pivotCount = count;
        pivot = node;
      }
    }

    const pivotNeighbours = neighbours.get(pivot)!;
    for (const node of [...candidates]) {
      if (pivotNeighbours.has(node)) continue;

      const nodeNeighbours = neighbours.get(node)!;
      const nextCandidates = new Set([...candidates].filter((other) => nodeNeighbours.has(other)));
      const nextExcluded = new Set([...excluded].filter((other) => nodeNeighbours.has(other)));

      bronKerbosch([...current, node], nextCandidates, nextExcluded);
      candidates.delete(node);
      excluded.add(node);
    }
  };

  bronKerbosch([], new Set(computers), new Set());
  return best.sort();
}

/** Part 1: how many 3-computer LANs include a computer starting with `t`? */
export function part1(input: string): number {
  return triangles(parseNetwork(input)).filter(hasT).length;
}

/** Part 2: the largest LAN's password (its names sorted, comma joined). */
export function part2(input: string): string {
  return largestClique(parseNetwork(input)).join(",");
}
