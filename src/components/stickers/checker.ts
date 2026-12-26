import { outline } from "./path";

// A checkerboard with a bulge at (x, y), both from -1 to 1. `strength` 1 is the
// resting bulge, 0 is flat, below 0 is a dent.

const CELLS = 10;
const HALF = 72;
const RADIUS = 58 / 72;
const MARGIN = 3; // extra cells, so a moved bulge never runs out of pattern

const STEPS = [0, 0.2, 0.4, 0.6, 0.8]; // points along each side of a square

export function checkerPath(x: number, y: number, strength: number) {
  const point = (col: number, row: number) => {
    const dx = (col / CELLS) * 2 - 1 - x;
    const dy = (row / CELLS) * 2 - 1 - y;
    const r = Math.hypot(dx, dy) || 1e-6;
    const full = (Math.sin((r / RADIUS) * (Math.PI / 2)) * RADIUS) / r;
    const k = r < RADIUS ? 1 + (full - 1) * strength : 1;
    return [HALF + (x + dx * k) * HALF, HALF + (y + dy * k) * HALF];
  };

  let path = "";
  for (let i = -MARGIN; i < CELLS + MARGIN; i++) {
    for (let j = -MARGIN; j < CELLS + MARGIN; j++) {
      if (!((i + j) & 1)) continue;
      const sides = STEPS.flatMap((t) => [[i + t, j], [i + 1, j + t], [i + 1 - t, j + 1], [i, j + 1 - t]]);
      const ordered = [0, 1, 2, 3].flatMap((side) => STEPS.map((_, k) => sides[k * 4 + side]));
      const square = ordered.map(([col, row]) => point(col, row));
      const seen = [0, 1].every((axis) => square.some((p) => p[axis] > 0) && square.some((p) => p[axis] < HALF * 2));
      if (seen) path += outline(square);
    }
  }
  return path;
}
