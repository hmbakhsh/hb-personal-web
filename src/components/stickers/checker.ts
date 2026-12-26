// A checkerboard with a bulge at (x, y), both from -1 to 1. `strength` 1 is the
// resting bulge, 0 is flat, below 0 is a dent.

const CELLS = 12;
const HALF = 72;
const RADIUS = 0.86;
const MARGIN = 4; // extra cells, so a moved bulge never runs out of pattern

export function checkerPath(x: number, y: number, strength: number) {
  const point = (col: number, row: number) => {
    const dx = (col / CELLS) * 2 - 1 - x;
    const dy = (row / CELLS) * 2 - 1 - y;
    const r = Math.hypot(dx, dy) || 1e-6;
    const full = (Math.sin((r / RADIUS) * (Math.PI / 2)) * RADIUS) / r;
    const k = r < RADIUS ? 1 + (full - 1) * strength : 1;
    return `${(HALF + (x + dx * k) * HALF).toFixed(1)} ${(HALF + (y + dy * k) * HALF).toFixed(1)}`;
  };

  let path = "";
  for (let i = -MARGIN; i < CELLS + MARGIN; i++) {
    for (let j = -MARGIN; j < CELLS + MARGIN; j++) {
      if (!((i + j) & 1)) continue;
      path += `M${[
        point(i, j),
        point(i + 0.5, j),
        point(i + 1, j),
        point(i + 1, j + 0.5),
        point(i + 1, j + 1),
        point(i + 0.5, j + 1),
        point(i, j + 1),
        point(i, j + 0.5),
      ].join("L")}Z`;
    }
  }
  return path;
}
