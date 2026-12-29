import { normalize } from "../../lib/aoc.ts";

export const meta = {
  day: 16,
  title: "Reindeer Maze",
  url: "https://adventofcode.com/2024/day/16",
};

/** A reindeer maze: its grid plus the start and end cells. */
export interface Maze {
  width: number;
  height: number;
  walls: boolean[][];
  start: { row: number; col: number };
  end: { row: number; col: number };
}

/** Facing: 0 = north, 1 = east, 2 = south, 3 = west. */
export const FACINGS: ReadonlyArray<readonly [number, number]> = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
];

/** The reindeer always starts facing east. */
export const START_FACING = 1;

/** Cost of walking forward one tile. */
export const STEP_COST = 1;
/** Cost of turning 90 degrees. */
export const TURN_COST = 1000;

/** Parse the maze, locating `S` and `E`. */
export function parseMaze(input: string): Maze {
  const lines = normalize(input)
    .split("\n")
    .map((line) => line.trimEnd())
    .filter((line) => line.length > 0);

  let start: Maze["start"] | undefined;
  let end: Maze["end"] | undefined;
  const walls = lines.map((line, row) =>
    [...line].map((char, col) => {
      if (char === "S") start = { row, col };
      if (char === "E") end = { row, col };
      return char === "#";
    }),
  );

  if (!start || !end) throw new Error("the maze needs both an S and an E tile");
  return { width: lines[0].length, height: lines.length, walls, start, end };
}

/** A state in the Dijkstra search: where the reindeer is and which way it faces. */
export interface State {
  row: number;
  col: number;
  facing: number;
}

export function stateKey(state: State): string {
  return `${state.row},${state.col},${state.facing}`;
}

/**
 * One Dijkstra pass over `(row, col, facing)` states: forward costs 1, each
 * quarter turn costs 1000. With `backwards`, the edges are reversed (used to
 * measure how far each state is from the end tile).
 *
 * A small binary heap keeps the 141x141 real maze well under a second.
 */
export function dijkstra(maze: Maze, sources: State[], backwards: boolean): Map<string, number> {
  const { width, height, walls } = maze;
  const best = new Map<string, number>();
  const heap: Array<{ state: State; cost: number }> = [];

  const heapPush = (item: { state: State; cost: number }): void => {
    heap.push(item);
    let index = heap.length - 1;
    while (index > 0) {
      const parent = (index - 1) >> 1;
      if (heap[parent].cost <= heap[index].cost) break;
      [heap[parent], heap[index]] = [heap[index], heap[parent]];
      index = parent;
    }
  };

  const heapPop = (): { state: State; cost: number } => {
    const top = heap[0];
    const last = heap.pop()!;
    if (heap.length > 0) {
      heap[0] = last;
      let index = 0;
      for (;;) {
        const left = index * 2 + 1;
        const right = left + 1;
        let smallest = index;
        if (left < heap.length && heap[left].cost < heap[smallest].cost) smallest = left;
        if (right < heap.length && heap[right].cost < heap[smallest].cost) smallest = right;
        if (smallest === index) break;
        [heap[smallest], heap[index]] = [heap[index], heap[smallest]];
        index = smallest;
      }
    }
    return top;
  };

  const push = (state: State, cost: number): void => {
    const key = stateKey(state);
    const known = best.get(key);
    if (known !== undefined && known <= cost) return;
    best.set(key, cost);
    heapPush({ state, cost });
  };

  for (const source of sources) push(source, 0);

  while (heap.length > 0) {
    const { state, cost } = heapPop();
    if ((best.get(stateKey(state)) ?? Infinity) < cost) continue;

    push({ ...state, facing: (state.facing + 3) % 4 }, cost + TURN_COST);
    push({ ...state, facing: (state.facing + 1) % 4 }, cost + TURN_COST);

    // Forward: step in the facing direction. Backwards: step back along it.
    const [dr, dc] = FACINGS[state.facing];
    const nextRow = backwards ? state.row - dr : state.row + dr;
    const nextCol = backwards ? state.col - dc : state.col + dc;
    if (nextRow < 0 || nextRow >= height || nextCol < 0 || nextCol >= width) continue;
    if (walls[nextRow][nextCol]) continue;
    push({ row: nextRow, col: nextCol, facing: state.facing }, cost + STEP_COST);
  }

  return best;
}

/** The cheapest score from S (facing east) to E (any facing). */
export function bestScore(maze: Maze): number {
  const fromStart = dijkstra(maze, [{ ...maze.start, facing: START_FACING }], false);
  let answer = Infinity;
  for (let facing = 0; facing < 4; facing += 1) {
    const cost = fromStart.get(stateKey({ ...maze.end, facing }));
    if (cost !== undefined && cost < answer) answer = cost;
  }
  return answer;
}

/**
 * Tiles that lie on at least one best-scoring path.
 *
 * A state is on some optimal path when `start -> state` plus `state -> end`
 * equals the best score. The reverse distance is measured by running the same
 * Dijkstra on the reversed graph from the end tile (in every facing: arriving
 * at E facing anything is fine).
 */
export function tilesOnBestPaths(maze: Maze): Set<string> {
  const fromStart = dijkstra(maze, [{ ...maze.start, facing: START_FACING }], false);
  const endStates: State[] = [0, 1, 2, 3].map((facing) => ({ ...maze.end, facing }));
  const toEnd = dijkstra(maze, endStates, true);
  const best = bestScore(maze);

  const tiles = new Set<string>();
  for (const [key, cost] of fromStart) {
    const [row, col, facing] = key.split(",").map(Number);
    const back = toEnd.get(stateKey({ row, col, facing }));
    if (back === undefined) continue;
    if (cost + back === best) tiles.add(`${row},${col}`);
  }
  return tiles;
}

/** Part 1: the lowest possible score. */
export function part1(input: string): number {
  return bestScore(parseMaze(input));
}

/** Part 2: how many tiles are on at least one best-scoring path? */
export function part2(input: string): number {
  return tilesOnBestPaths(parseMaze(input)).size;
}
