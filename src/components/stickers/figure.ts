// The dotted figure from 36labs.ai, sitting on two cushions. `up` goes from 0
// (looking at his phone) to 1 (looking at you).

const WIDTH = 118;
const HEIGHT = 150;
const CELL = 1.8;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

type Limb = { width: number; points: number[] };

const mix = (from: number[], to: number[], t: number) => from.map((v, i) => v + (to[i] - v) * t);
const round = (v: number) => +v.toFixed(1);
const toPath = (points: number[]) => `M${points.map(round).join(" ")}`;

function pose(up: number) {
  const limbs: Limb[] = [
    { width: 21, points: [40, 46, 34, 64, 38, 88] },
    { width: 13, points: [40, 92, 72, 90] },
    { width: 11, points: [72, 91, 74, 122, 73, 134, 84, 134] },
    { width: 8, points: mix([42, 50, 50, 68, 66, 66], [42, 50, 47, 72, 63, 80], up) },
    { width: 16, points: [24, 108, 50, 108] },
    { width: 16, points: [24, 126, 50, 126] },
  ];
  const [x, y, tilt] = mix([50, 26, 28], [44, 21, -12], up);
  const phone = mix([69, 66, 74, 56], [68, 80, 79, 76], up);
  return { limbs, head: { x, y, tilt }, phone };
}

function distanceToLine(px: number, py: number, points: number[]) {
  let nearest = Infinity;
  for (let i = 0; i + 3 < points.length; i += 2) {
    const [ax, ay, bx, by] = points.slice(i, i + 4);
    const dx = bx - ax;
    const dy = by - ay;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    nearest = Math.min(nearest, Math.hypot(px - ax - dx * t, py - ay - dy * t));
  }
  return nearest;
}

export function figureMarkup(up: number) {
  const { limbs, head, phone } = pose(up);

  const silhouette = (grow: number, colour: string) =>
    `<g fill="none" stroke="${colour}" stroke-linecap="round" stroke-linejoin="round">` +
    limbs.map((l) => `<path stroke-width="${l.width + grow}" d="${toPath(l.points)}"/>`).join("") +
    `<ellipse cx="${round(head.x)}" cy="${round(head.y)}" rx="9" ry="10" fill="${colour}" stroke-width="${grow}" transform="rotate(${round(head.tilt)} ${round(head.x)} ${round(head.y)})"/>` +
    `<path stroke-width="${5 + grow}" d="${toPath(phone)}"/></g>`;

  const angle = (head.tilt * Math.PI) / 180;
  const inHead = (x: number, y: number) => {
    const dx = x - head.x;
    const dy = y - head.y;
    const u = (dx * Math.cos(angle) + dy * Math.sin(angle)) / 9;
    const v = (dy * Math.cos(angle) - dx * Math.sin(angle)) / 10;
    return (Math.hypot(u, v) - 1) * 9;
  };

  let bodyDots = "";
  let phoneDots = "";
  for (let row = 0; row < HEIGHT / CELL; row++) {
    for (let col = 0; col < WIDTH / CELL; col++) {
      const x = (col + 0.5) * CELL;
      const y = (row + 0.5) * CELL;
      const coverage = (edge: number) => Math.max(0, Math.min(1, 0.5 - edge / CELL));
      const body = coverage(
        Math.min(inHead(x, y), ...limbs.map((l) => distanceToLine(x, y, l.points) - l.width / 2)),
      );
      const glow = coverage(distanceToLine(x, y, phone) - 2.5);
      const threshold = (BAYER[(row % 4) * 4 + (col % 4)] + 0.5) / 16;
      const dot = `M${round(x)} ${round(y)}h0`;
      if (glow > threshold) phoneDots += dot;
      else if (body * (1 - 0.28 * (y / HEIGHT)) > threshold) bodyDots += dot;
    }
  }

  return (
    silhouette(18, "#fff") +
    silhouette(9, "#0d0d0f") +
    `<g fill="none" stroke-width="1.6" stroke-linecap="round"><path stroke="#d9d9d2" d="${bodyDots}"/><path stroke="#8fb0ff" d="${phoneDots}"/></g>`
  );
}
