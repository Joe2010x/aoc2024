import { normalize } from "../../lib/aoc.ts";

export const meta = {
  day: 5,
  title: "Print Queue",
  url: "https://adventofcode.com/2024/day/5",
};

/** The parsed puzzle: ordering rules plus the updates to validate. */
export interface PrintQueue {
  /** `before[x]` = every page that must come after `x`, from the `X|Y` rules. */
  after: Map<number, Set<number>>;
  /** One array of page numbers per update line. */
  updates: number[][];
}

/**
 * Split the input into its two sections: `X|Y` ordering rules, then a blank
 * line, then comma-separated updates. CRLF tolerant.
 */
export function parseQueue(input: string): PrintQueue {
  const [rulesSection, updatesSection = ""] = normalize(input).split(/\n\s*\n/);

  const after = new Map<number, Set<number>>();
  for (const raw of rulesSection.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const match = /^(\d+)\|(\d+)$/.exec(line);
    if (!match) throw new Error(`cannot parse ordering rule: ${JSON.stringify(line)}`);
    const before = Number(match[1]);
    const later = Number(match[2]);
    let set = after.get(before);
    if (!set) {
      set = new Set<number>();
      after.set(before, set);
    }
    set.add(later);
  }

  const updates = updatesSection
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => line.split(",").map(Number));

  return { after, updates };
}

/** Is `update` in the right order under the given rules? */
export function isOrdered(update: number[], after: Map<number, Set<number>>): boolean {
  const position = new Map<number, number>();
  for (let index = 0; index < update.length; index += 1) position.set(update[index], index);

  for (let index = 0; index < update.length; index += 1) {
    const page = update[index];
    const later = after.get(page);
    if (!later) continue;
    for (const other of later) {
      const otherPosition = position.get(other);
      if (otherPosition !== undefined && otherPosition < index) return false;
    }
  }
  return true;
}

/** The middle page of an update. */
export function middlePage(update: number[]): number {
  return update[(update.length - 1) / 2];
}

/**
 * Put an unordered update into a valid order. Treat the rules that mention
 * only pages in this update as a DAG and topologically sort it — ties are
 * broken by inserting the smallest available page first, which is a valid
 * order whenever one exists (the puzzle's rules form a total-ish order per
 * update).
 */
export function orderUpdate(update: number[], after: Map<number, Set<number>>): number[] {
  const pages = new Set(update);
  const incoming = new Map<number, Set<number>>();
  for (const page of pages) incoming.set(page, new Set<number>());

  for (const [before, laters] of after) {
    if (!pages.has(before)) continue;
    for (const later of laters) {
      if (pages.has(later)) incoming.get(later)!.add(before);
    }
  }

  const ordered: number[] = [];
  const placed = new Set<number>();
  while (placed.size < pages.size) {
    const ready = [...pages]
      .filter((page) => !placed.has(page) && [...incoming.get(page)!].every((pred) => placed.has(pred)))
      .sort((a, b) => a - b);
    if (ready.length === 0) throw new Error("ordering rules contain a cycle");
    for (const page of ready) {
      placed.add(page);
      ordered.push(page);
    }
  }
  return ordered;
}

/** Part 1: sum the middle pages of updates that are already in order. */
export function part1(input: string): number {
  const { after, updates } = parseQueue(input);
  return updates.filter((update) => isOrdered(update, after)).reduce((total, update) => total + middlePage(update), 0);
}

/** Part 2: sum the middle pages of the updates that had to be reordered. */
export function part2(input: string): number {
  const { after, updates } = parseQueue(input);
  return updates
    .filter((update) => !isOrdered(update, after))
    .reduce((total, update) => total + middlePage(orderUpdate(update, after)), 0);
}
