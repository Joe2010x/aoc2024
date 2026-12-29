import { normalize } from "../../lib/aoc.ts";

export const meta = {
  day: 18,
  title: "RAM Run",
  url: "https://adventofcode.com/2024/day/18",
};

/** A byte's landing coordinate: x is the column, y the row. */
export interface Byte {
  x: number;
  y: number;
}

/** The real memory space is 71x71 (coordinates 0..70). */
export const REAL_SIZE = 71;
/** And the first kilobyte of bytes falls before part 1's question. */
export const REAL_BYTES = 1024;

/** Parse the `x,y` byte list in landing order. */
export function parseBytes(input: string): Byte[] {
  return normalize(input)
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => {
      const match = /^(\d+),(\d+)$/.exec(line);
      if (!match) throw new Error(`cannot parse byte: ${JSON.stringify(line)}`);
      return { x: Number(match[1]), y: Number(match[2]) };
    });
}

const STEPS: ReadonlyArray<readonly [number, number]> = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

/**
 * Shortest path length from (0,0) to (size-1,size-1) through the grid with
 * the first `fallen` bytes blocked, or -1 when the exit is unreachable.
 */
export function shortestPath(bytes: Byte[], fallen: number, size: number): number {
  const blocked = new Uint8Array(size * size);
  for (let index = 0; index < fallen; index += 1) blocked[bytes[index].y * size + bytes[index].x] = 1;

  const target = size * size - 1;
  if (blocked[0] === 1 || blocked[target] === 1) return -1;

  const distance = new Int32Array(size * size).fill(-1);
  distance[0] = 0;
  const queue: number[] = [0];

  for (let head = 0; head < queue.length; head += 1) {
    const cell = queue[head];
    if (cell === target) return distance[cell];
    const row = Math.floor(cell / size);
    const col = cell % size;

    for (const [dr, dc] of STEPS) {
      const nextRow = row + dr;
      const nextCol = col + dc;
      if (nextRow < 0 || nextRow >= size || nextCol < 0 || nextCol >= size) continue;
      const next = nextRow * size + nextCol;
      if (blocked[next] === 1 || distance[next] !== -1) continue;
      distance[next] = distance[cell] + 1;
      queue.push(next);
    }
  }

  return distance[target];
}

/**
 * The first byte that makes the exit unreachable. Reachability only ever gets
 * worse as more bytes fall, so binary search over the prefix length finds the
 * boundary in O(log n) BFS runs.
 */
export function firstBlockingByte(bytes: Byte[], size: number): Byte {
  const reachable = (fallen: number): boolean => shortestPath(bytes, fallen, size) !== -1;
  if (reachable(bytes.length)) throw new Error("the exit is never blocked");

  let low = 0; // reachable
  let high = bytes.length; // unreachable
  while (high - low > 1) {
    const middle = Math.floor((low + high) / 2);
    if (reachable(middle)) low = middle;
    else high = middle;
  }
  return bytes[high - 1];
}

/** Part 1: shortest path after 1024 bytes on the real 71x71 grid. */
export function part1(input: string): number {
  return shortestPath(parseBytes(input), REAL_BYTES, REAL_SIZE);
}

/** Part 2: the first byte that cuts the exit off, as `x,y`. */
export function part2(input: string): string {
  const byte = firstBlockingByte(parseBytes(input), REAL_SIZE);
  return `${byte.x},${byte.y}`;
}
