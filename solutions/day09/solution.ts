import { normalize } from "../../lib/aoc.ts";

export const meta = {
  day: 9,
  title: "Disk Fragmenter",
  url: "https://adventofcode.com/2024/day/9",
};

/**
 * Parse the dense disk map: digits alternate file length / free space length,
 * starting with a file. `12345` -> files 1, 3, 5 with gaps of 2, 4.
 */
export function parseDiskMap(input: string): number[] {
  return [...normalize(input).trim()].map((char) => {
    const digit = Number(char);
    if (!Number.isInteger(digit) || digit < 0 || digit > 9) {
      throw new Error(`not a disk map digit: ${JSON.stringify(char)}`);
    }
    return digit;
  });
}

/** Expand the dense map into one entry per block: file ID or `-1` for free. */
export function expandDisk(digits: number[]): number[] {
  const blocks: number[] = [];
  let fileId = 0;
  for (let index = 0; index < digits.length; index += 1) {
    const length = digits[index];
    if (index % 2 === 0) {
      for (let n = 0; n < length; n += 1) blocks.push(fileId);
      fileId += 1;
    } else {
      for (let n = 0; n < length; n += 1) blocks.push(-1);
    }
  }
  return blocks;
}

/**
 * Compact by moving one block at a time: always the rightmost file block into
 * the leftmost gap, until no gaps remain before the last file block.
 */
export function compactBlocks(blocks: number[]): void {
  let left = 0;
  let right = blocks.length - 1;
  while (left < right) {
    if (blocks[left] !== -1) {
      left += 1;
      continue;
    }
    if (blocks[right] === -1) {
      right -= 1;
      continue;
    }
    blocks[left] = blocks[right];
    blocks[right] = -1;
    left += 1;
    right -= 1;
  }
}

/** Sum of position * file ID over every occupied block. */
export function checksum(blocks: number[]): number {
  let total = 0;
  for (let position = 0; position < blocks.length; position += 1) {
    if (blocks[position] !== -1) total += position * blocks[position];
  }
  return total;
}

/**
 * Whole-file compaction: walk the files from highest ID down. A file moves to
 * the start of the leftmost free gap that is big enough and lies to its left;
 * the original spot becomes free space. Moving into a gap shrinks the gap
 * from its left edge (the remaining free cells stay where they are).
 * Returns the reordered block array.
 */
export function compactWholeFiles(digits: number[]): number[] {
  const blocks = expandDisk(digits);

  // Lay out files and gaps in block coordinates.
  interface Extent {
    start: number;
    length: number;
  }
  const files: Extent[] = [];
  const gaps: Extent[] = [];
  let cursor = 0;
  for (let index = 0; index < digits.length; index += 1) {
    const extent = { start: cursor, length: digits[index] };
    if (index % 2 === 0) files.push(extent);
    else gaps.push(extent);
    cursor += digits[index];
  }

  for (let id = files.length - 1; id >= 0; id -= 1) {
    const file = files[id];
    if (file.length === 0) continue;

    const target = gaps.find((gap) => gap.length >= file.length && gap.start < file.start);
    if (!target) continue;

    for (let n = 0; n < file.length; n += 1) {
      blocks[target.start + n] = id;
      blocks[file.start + n] = -1;
    }
    // The gap shrinks from the left; the file's old spot becomes a gap at the
    // end of the array (never a valid target for a file handled later, which
    // always has a smaller id and an earlier start).
    target.start += file.length;
    target.length -= file.length;
  }

  return blocks;
}

/** Part 1: checksum after compacting one block at a time. */
export function part1(input: string): number {
  const blocks = expandDisk(parseDiskMap(input));
  compactBlocks(blocks);
  return checksum(blocks);
}

/** Part 2: checksum after compacting whole files only. */
export function part2(input: string): number {
  return checksum(compactWholeFiles(parseDiskMap(input)));
}
