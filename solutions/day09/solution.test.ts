import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import {
  checksum,
  compactBlocks,
  compactWholeFiles,
  expandDisk,
  parseDiskMap,
  part1,
  part2,
} from "./solution.ts";

const example = readFileSync(join(import.meta.dirname, "input.example.txt"), "utf8");

test("the example disk map is 19 digits", () => {
  assert.equal(parseDiskMap(example).length, 19);
  assert.equal(example.trim(), "2333133121414131402");
});

test("12345 expands to 0..111....22222", () => {
  const blocks = expandDisk([1, 2, 3, 4, 5]);
  assert.equal(blocks.length, 15);
  assert.equal(blocks.join(","), "0,-1,-1,1,1,1,-1,-1,-1,-1,2,2,2,2,2");
});

test("compacting 12345 gives the documented result", () => {
  const blocks = expandDisk([1, 2, 3, 4, 5]);
  compactBlocks(blocks);
  assert.equal(blocks.join(","), "0,2,2,1,1,1,2,2,2,-1,-1,-1,-1,-1,-1");
});

test("part 1 of the example is 1928", () => {
  assert.equal(part1(example), 1928);
});

test("whole-file compaction keeps every file contiguous and its checksum 2858", () => {
  const blocks = compactWholeFiles(parseDiskMap(example));
  assert.equal(checksum(blocks), 2858);

  // Every file's blocks are adjacent: the same id may not reappear after a gap
  // or another id.
  const seen = new Set<number>();
  let previous = -1;
  for (const block of blocks) {
    if (block === -1) {
      previous = -1;
      continue;
    }
    if (block !== previous) {
      assert.equal(seen.has(block), false, `file ${block} is split`);
      seen.add(block);
    }
    previous = block;
  }
});

test("part 2 of the example is 2858", () => {
  assert.equal(part2(example), 2858);
});

test("a disk map with no gaps compacts to itself", () => {
  assert.equal(part1("909"), checksum(expandDisk([9, 0, 9])));
  assert.equal(part2("909"), checksum(expandDisk([9, 0, 9])));
});

test("malformed disk maps are rejected", () => {
  assert.throws(() => parseDiskMap("12x"), /not a disk map digit/);
  assert.throws(() => parseDiskMap("1.2"), /not a disk map digit/);
});
