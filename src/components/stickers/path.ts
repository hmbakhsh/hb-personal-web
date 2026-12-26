// Short path data. These drawings ship in the page's HTML, so steps are written
// relative to the last point, to a tenth of a unit.

const tenth = (v: number) => Math.round(v * 10);
const text = (tenths: number) => String(tenths / 10).replace(/^(-?)0\./, "$1.");
const pair = (x: number, y: number) => `${text(x)}${y < 0 ? "" : " "}${text(y)}`;

/** A closed shape with straight sides. */
export function outline(points: readonly (readonly number[])[]) {
  let x = 0;
  let y = 0;
  return `${points
    .map((point, i) => {
      const [toX, toY] = point.map(tenth);
      const step = pair(toX - x, toY - y);
      [x, y] = [toX, toY];
      if (i === 0) return `M${step}`;
      return i === 1 ? `l${step}` : step.startsWith("-") ? step : ` ${step}`;
    })
    .join("")}z`;
}

/** A smooth line through points, instead of straight pieces between them. */
export function smooth(points: readonly (readonly number[])[], closed = false) {
  const at = (i: number) => points[(i + points.length) % points.length].map(tenth);
  const middle = (i: number) => {
    const [a, b] = [at(i), at(i + 1)];
    return [Math.round((a[0] + b[0]) / 2), Math.round((a[1] + b[1]) / 2)];
  };
  let from = closed ? middle(-1) : at(0);
  let path = `M${pair(from[0], from[1])}`;
  for (let i = closed ? 0 : 1; i < points.length - (closed ? 0 : 1); i++) {
    const [through, to] = [at(i), middle(i)];
    path += `q${pair(through[0] - from[0], through[1] - from[1])} ${pair(to[0] - from[0], to[1] - from[1])}`;
    from = to;
  }
  return closed ? `${path}z` : path;
}
