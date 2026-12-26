import { outline } from "./path";

// Three people from the 36labs.ai crowd: same proportions, slouch, walk and dot
// pattern as the site. Body units put the feet at 0 and the crown near -1.

export const CROWD = { width: 140, height: 180 };
const CELL = 4;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const SAMPLES = [0.17, 0.5, 0.83];

const THIGH = 0.25;
const SHIN = 0.235;
const ANKLE = 0.035;
const HIP = 0.505;
const REACH = (THIGH + SHIN) * 0.985;

const STRIDE = 0.27;
const STANCE = 0.62;
const LIFT = 0.032;
const TOE_UP = 0.22;
const TOE_OFF = 0.45;

// Height, back edge, front edge.
const TORSO = [
  [-0.848, -0.03, 0.032],
  [-0.832, -0.05, 0.05],
  [-0.795, -0.062, 0.062],
  [-0.72, -0.062, 0.076],
  [-0.62, -0.05, 0.056],
  [-0.53, -0.054, 0.058],
  [-0.47, -0.05, 0.052],
];

type Point = [number, number];
/** A body part: a hit test for the dots, and an outline for the die-cut edge. */
type Shape = { has: (x: number, y: number) => boolean; outline: Point[] };
type Pose = { phase: number; up?: number };
type Place = { x: number; feet: number; height: number; flip: 1 | -1 };

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (from: number, to: number, v: number) => {
  const t = clamp((v - from) / (to - from), 0, 1);
  return t * t * (3 - 2 * t);
};

const CURVE = Array.from({ length: 13 }, (_, i) => (i / 12) * Math.PI);

// A limb: thick at one end, thinner at the other.
const limb = ([ax, ay]: Point, ar: number, [bx, by]: Point, br: number): Shape => {
  const dx = bx - ax;
  const dy = by - ay;
  const length = dx * dx + dy * dy || 1e-9;
  const side = Math.atan2(dy, dx) + Math.PI / 2;
  const cap = (x: number, y: number, radius: number, from: number) =>
    CURVE.map((a): Point => [x + Math.cos(from + a) * radius, y + Math.sin(from + a) * radius]);
  return {
    has: (x, y) => {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / length, 0, 1);
      return Math.hypot(x - ax - dx * t, y - ay - dy * t) < mix(ar, br, t);
    },
    outline: [...cap(ax, ay, ar, side), ...cap(bx, by, br, side + Math.PI)],
  };
};

const polygon = (outline: Point[]): Shape => ({
  outline,
  has: (x, y) => {
    let inside = false;
    outline.forEach(([ax, ay], i) => {
      const [bx, by] = outline[(i + 1) % outline.length];
      if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
    });
    return inside;
  },
});

// Rounds a rough outline by cutting its corners.
const soften = (points: Point[], passes = 3): Point[] =>
  passes === 0
    ? points
    : soften(
        points.flatMap(([ax, ay], i): Point[] => {
          const [bx, by] = points[(i + 1) % points.length];
          return [
            [mix(ax, bx, 0.25), mix(ay, by, 0.25)],
            [mix(ax, bx, 0.75), mix(ay, by, 0.75)],
          ];
        }),
        passes - 1,
      );

const turn = (points: Point[], cx: number, cy: number, angle: number) =>
  points.map(
    ([x, y]): Point => [cx + x * Math.cos(angle) - y * Math.sin(angle), cy + x * Math.sin(angle) + y * Math.cos(angle)],
  );

const HEAD = [...CURVE, ...CURVE.map((a) => a + Math.PI)].map((a): Point => [Math.cos(a) * 0.052, Math.sin(a) * 0.059]);
const PHONE: Point[] = [[-0.015, -0.045], [0.015, -0.045], [0.015, 0.045], [-0.015, 0.045]];

// Where a foot is at a point in the walk: forward, height, roll, heel height.
function footAt(phase: number) {
  const heel = (roll: number) =>
    Math.max(
      0,
      -0.022 * Math.sin(roll) + 0.02 * Math.cos(roll) - 0.02,
      0.075 * Math.sin(roll) + 0.024 * Math.cos(roll) - 0.024,
    );
  const slide = (roll: number) =>
    roll < 0
      ? 0.022 * Math.cos(roll) + 0.02 * Math.sin(roll) - 0.022
      : 0.075 - (0.075 * Math.cos(roll) - 0.024 * Math.sin(roll));

  if (phase < STANCE) {
    const t = phase / STANCE;
    const roll = t < 0.16 ? -TOE_UP * (1 - smoothstep(0, 0.16, t)) : t > 0.58 ? TOE_OFF * ((t - 0.58) / 0.42) ** 2 : 0;
    return { x: STRIDE * (0.5 - t) + slide(roll), lift: 0, roll, heel: heel(roll) };
  }
  const t = (phase - STANCE) / (1 - STANCE);
  const from = -STRIDE / 2 + slide(TOE_OFF);
  const to = STRIDE / 2 + slide(-TOE_UP);
  const speed = (-STRIDE * (1 - STANCE)) / STANCE;
  const roll = mix(TOE_OFF, -TOE_UP, smoothstep(0, 0.8, t));
  return {
    x:
      (2 * t ** 3 - 3 * t ** 2 + 1) * from +
      (t ** 3 - 2 * t ** 2 + t) * speed +
      (3 * t ** 2 - 2 * t ** 3) * to +
      (t ** 3 - t ** 2) * speed,
    lift: LIFT * 6.75 * t * (1 - t) ** 2,
    roll,
    heel: heel(roll),
  };
}

// `up` goes from walking with his phone (0) to standing still, looking up (1).
function build({ phase, up = 0 }: Pose) {
  const stride = 1 - up;
  const feet = [0, 0.5].map((offset, i) => {
    const walking = footAt((phase + offset) % 1);
    const standing = i ? 0.03 : -0.02;
    return {
      x: mix(standing, walking.x, stride),
      lift: walking.lift * stride,
      roll: walking.roll * stride,
      heel: walking.heel * stride,
    };
  });
  const hip = Math.min(HIP, ...feet.map((f) => ANKLE + f.lift + f.heel + Math.sqrt(REACH ** 2 - f.x ** 2))) - 0.004;
  const drop = HIP - hip;
  const lean = mix(0.02, 0.006, up);
  const leanAt = (y: number) => lean * clamp((-y - 0.47) / 0.4, 0, 1.2);
  const body: Shape[] = [];

  feet.forEach((foot, i) => {
    const hipX = i ? 0.012 : -0.012;
    const ankleY = -(ANKLE + foot.lift + foot.heel);
    const dy = ankleY + hip;
    const reach = Math.min(Math.hypot(foot.x, dy), (THIGH + SHIN) * 0.999);
    const bend = Math.acos(clamp((THIGH ** 2 + reach ** 2 - SHIN ** 2) / (2 * THIGH * reach), -1, 1));
    const angle = Math.atan2(foot.x, dy) + bend;
    const knee: Point = [hipX + Math.sin(angle) * THIGH, -hip + Math.cos(angle) * THIGH];
    const ankle: Point = [hipX + foot.x, ankleY];
    const cos = Math.cos(foot.roll);
    const sin = Math.sin(foot.roll);
    body.push(
      limb([hipX, -hip], 0.04, knee, 0.035),
      limb(knee, 0.033, ankle, 0.021),
      limb(
        [ankle[0] - 0.022 * cos - 0.02 * sin, ankleY - 0.022 * sin + 0.02 * cos - 0.004],
        0.023,
        [ankle[0] + 0.075 * cos - 0.024 * sin, ankleY + 0.075 * sin + 0.024 * cos - 0.002],
        0.016,
      ),
    );
  });

  const edge = (side: 1 | 2) =>
    TORSO.map((row): Point => [row[side] + leanAt(row[0]), row[0] + (row[0] < -0.5 ? drop : drop * 0.5)]);
  body.push(polygon(soften([...edge(1), ...edge(2).reverse()])));
  body.push(limb([0, -0.5 + drop], 0.05, [0, -hip], 0.045));

  // One arm holds the phone up. The other swings while walking.
  const shoulder: Point = [leanAt(-0.795), -0.795 + drop];
  const forearm = mix(2.25, 1.05, up);
  const elbow: Point = [shoulder[0] + Math.sin(-0.08) * 0.165, shoulder[1] + Math.cos(0.08) * 0.165];
  const hand: Point = [elbow[0] + Math.sin(forearm) * 0.13, elbow[1] + Math.cos(forearm) * 0.13];
  body.push(limb(shoulder, 0.035, elbow, 0.028), limb(elbow, 0.027, hand, 0.02), limb(hand, 0.023, hand, 0.023));
  const swing = -Math.cos(Math.PI * 2 * (phase - 0.04)) * 0.3 * stride;
  if (stride > 0) {
    const back: Point = [shoulder[0] + Math.sin(swing) * 0.165, shoulder[1] + Math.cos(swing) * 0.165];
    const bend = swing + 0.18 + 0.25 * Math.max(0, swing);
    body.push(
      limb(shoulder, 0.035, back, 0.028),
      limb(back, 0.027, [back[0] + Math.sin(bend) * 0.14, back[1] + Math.cos(bend) * 0.14], 0.02),
    );
  }

  const headX = leanAt(-0.93) + mix(0.03, 0.006, up);
  const headY = -0.93 + drop + mix(0.006, -0.012, up);
  body.push(limb([leanAt(-0.83), -0.83 + drop], 0.033, [headX - 0.01, -0.88 + drop], 0.029));
  body.push(polygon(turn(HEAD, headX, headY, mix(0.3, -0.12, up))));

  const phone = polygon(turn(PHONE, hand[0] + 0.01, hand[1] - 0.02, mix(0.75, 1.5, up)));
  return { body, phone };
}

function person(pose: Pose, { x: centre, feet, height, flip }: Place) {
  const { body, phone } = build(pose);
  const edges = [...body, phone]
    .map((shape) => outline(shape.outline.map(([x, y]) => [centre + x * height * flip, feet + y * height])))
    .join("");
  const share = (col: number, row: number, has: Shape["has"]) => {
    let hits = 0;
    for (const sx of SAMPLES)
      for (const sy of SAMPLES)
        if (has((((col + sx) * CELL - centre) * flip) / height, ((row + sy) * CELL - feet) / height)) hits++;
    return hits / SAMPLES.length ** 2;
  };
  const inBody = (x: number, y: number) => body.some((shape) => shape.has(x, y));

  let bodyDots = "";
  let phoneDots = "";
  const firstCol = Math.floor((centre - height * 0.25) / CELL);
  const lastCol = Math.ceil((centre + height * 0.25) / CELL);
  for (let row = 0; row < CROWD.height / CELL; row++) {
    for (let col = firstCol; col < lastCol; col++) {
      const dot = `M${(col + 0.5) * CELL} ${(row + 0.5) * CELL}h0`;
      const threshold = (BAYER[(row % 4) * 4 + (((col % 4) + 4) % 4)] + 0.5) / 16;
      const fade = 1.05 - 0.3 * clamp((row * CELL - feet + height) / height, 0, 1);
      if (share(col, row, phone.has) > 0.25) phoneDots += dot;
      else if (share(col, row, inBody) * fade > threshold) bodyDots += dot;
    }
  }
  return { outline: edges, bodyDots, phoneDots };
}

// Gradients defined next to the drawing in art.tsx.
const paint = (name: string) => `url(#sticker-crowd-${name})`;
const LEFT: Place = { x: 42, feet: 160, height: 138, flip: -1 };
const RIGHT: Place = { x: 98, feet: 160, height: 138, flip: 1 };
const MIDDLE: Place = { x: 69, feet: 166, height: 150, flip: 1 };
// They stand close enough to overlap. These fill what gaps are left: between the
// people, and between the middle one's feet.
const BETWEEN = "M46 60H94V152H46Z";
const FEET = "M61 147H75V163H61Z";

/** `walked` is how far the outer two are through a stride. `up` is the middle one noticing you. */
export function crowdMarkup(walked: number, up: number) {
  const left = person({ phase: (0.1 + walked) % 1 }, LEFT);
  const right = person({ phase: (0.36 + walked) % 1 }, RIGHT);
  const middle = person({ phase: 0.12, up }, MIDDLE);
  const sides = left.outline + right.outline;

  const edge = (width: number, colour: string, outline: string) =>
    `<path fill="${colour}" stroke="${colour}" stroke-width="${width}" stroke-linejoin="round" d="${outline}"/>`;
  const dots = (width: number, colour: string, path: string) =>
    `<path fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" d="${path}"/>`;
  return (
    edge(22, paint("edge"), BETWEEN + sides + middle.outline) +
    edge(12, paint("body"), BETWEEN + sides) +
    dots(3.4, paint("grey"), left.bodyDots + right.bodyDots) +
    dots(4, "#fff", left.phoneDots + right.phoneDots) +
    edge(18, paint("edge"), middle.outline) +
    edge(12, paint("body"), middle.outline + FEET) +
    dots(3.4, paint("teal"), middle.bodyDots) +
    dots(4, "#fff", middle.phoneDots)
  );
}
