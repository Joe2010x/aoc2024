import { normalize } from "../../lib/aoc.ts";

export const meta = {
  day: 14,
  title: "Restroom Redoubt",
  url: "https://adventofcode.com/2024/day/14",
};

/** One robot: its starting position and its velocity (tiles per second). */
export interface Robot {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

/** The size of the tiled space the robots move in. */
export interface Area {
  width: number;
  height: number;
}

/**
 * The real puzzle space. The example in the puzzle text uses an 11x7 space
 * instead, which is why the helpers take the area explicitly and only the
 * `part1` / `part2` entry points hard-code `REAL_AREA`.
 */
export const REAL_AREA: Area = { width: 101, height: 103 };

/** Parse `p=x,y v=x,y` lines. */
export function parseRobots(input: string): Robot[] {
  const lines = normalize(input)
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  return lines.map((line) => {
    const match = /^p=(-?\d+),(-?\d+)\s+v=(-?\d+),(-?\d+)$/.exec(line);
    if (!match) throw new Error(`cannot parse robot: ${JSON.stringify(line)}`);
    return {
      x: Number(match[1]),
      y: Number(match[2]),
      vx: Number(match[3]),
      vy: Number(match[4]),
    };
  });
}

/** Where is the robot after `seconds`, wrapping at the edges? */
export function positionAt(robot: Robot, seconds: number, area: Area): { x: number; y: number } {
  const wrap = (value: number, modulo: number): number => ((value % modulo) + modulo) % modulo;
  return {
    x: wrap(robot.x + robot.vx * seconds, area.width),
    y: wrap(robot.y + robot.vy * seconds, area.height),
  };
}

/** Count robots in the four quadrants and multiply the counts. */
export function safetyFactor(robots: Robot[], seconds: number, area: Area): number {
  const middleX = (area.width - 1) / 2;
  const middleY = (area.height - 1) / 2;
  const quadrants = [0, 0, 0, 0];

  for (const robot of robots) {
    const { x, y } = positionAt(robot, seconds, area);
    if (x === middleX || y === middleY) continue;
    const index = (y > middleY ? 2 : 0) + (x > middleX ? 1 : 0);
    quadrants[index] += 1;
  }

  return quadrants.reduce((product, count) => product * count, 1);
}

/**
 * The robot layout at a given second, as a grid of booleans.
 */
export function layoutAt(robots: Robot[], seconds: number, area: Area): boolean[][] {
  const grid = Array.from({ length: area.height }, () => Array.from({ length: area.width }, () => false));
  for (const robot of robots) {
    const { x, y } = positionAt(robot, seconds, area);
    grid[y][x] = true;
  }
  return grid;
}

/**
 * How many robots have at least one other robot in the 8 cells around them?
 * Scattered robots mostly have no neighbours; a drawn picture is a dense
 * cluster, so this peaks on the Easter egg frame.
 */
export function clusteredCount(robots: Robot[], seconds: number, area: Area): number {
  const { width, height } = area;
  const occupied = new Uint8Array(width * height);
  const positions = robots.map((robot) => positionAt(robot, seconds, area));
  for (const { x, y } of positions) occupied[y * width + x] = 1;

  let clustered = 0;
  for (const { x, y } of positions) {
    let hasNeighbour = false;
    for (let dy = -1; dy <= 1 && !hasNeighbour; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (dx === 0 && dy === 0) continue;
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
        if (occupied[ny * width + nx] === 1) {
          hasNeighbour = true;
          break;
        }
      }
    }
    if (hasNeighbour) clustered += 1;
  }
  return clustered;
}

/**
 * Find the second at which the robots draw a picture.
 *
 * The Easter egg is the frame where the robots form a tight cluster, which
 * `clusteredCount` measures. The layout repeats every width*height seconds
 * (the two wrap periods are coprime for the real 101x103 space), so the
 * search covers one full period.
 */
export function findPicture(robots: Robot[], area: Area, limit?: number): number {
  const maxSeconds = limit ?? area.width * area.height;
  let bestSecond = 0;
  let bestScore = -1;

  for (let second = 0; second < maxSeconds; second += 1) {
    const score = clusteredCount(robots, second, area);
    if (score > bestScore) {
      bestScore = score;
      bestSecond = second;
    }
  }
  return bestSecond;
}

/** Part 1: the safety factor after 100 seconds in the real 101x103 space. */
export function part1(input: string): number {
  return safetyFactor(parseRobots(input), 100, REAL_AREA);
}

/** Part 2: the second at which the robots draw a picture. */
export function part2(input: string): number {
  return findPicture(parseRobots(input), REAL_AREA);
}
