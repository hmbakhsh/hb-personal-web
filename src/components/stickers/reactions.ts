import type { StickerName } from "./art";
import { checkerPath } from "./checker";
import { crowdMarkup } from "./crowd";
import { eyelidPath } from "./eyelid";

// What each sticker does when you pay attention to it.

export type Frame = {
  active: boolean; // hovered, tapped or held
  lift: number; // eased 0 to 1 version of `active`
  // Pointer inside the sticker, -1 to 1 from its centre.
  x: number;
  y: number;
  // Pointer from the sticker's centre in px, or null when it isn't on the page.
  pointer: { dx: number; dy: number } | null;
  dt: number;
};

export type Reaction = {
  press?: () => void;
  /** Draws one frame. Returns true while there is more to animate. */
  step: (frame: Frame) => boolean;
};

export const round = (v: number) => +v.toFixed(2);

/** Moves `value` towards `target`, landing exactly on it. */
export function ease(value: number, target: number, rate: number, dt: number) {
  const next = value + (target - value) * (1 - Math.exp(-rate * dt));
  return Math.abs(next - target) < 0.002 ? target : next;
}

const parts = (svg: SVGSVGElement, name: string) => [
  ...svg.querySelectorAll<SVGElement>(`[data-part="${name}"]`),
];

const BLINK_S = 0.26;

function eye(svg: SVGSVGElement): Reaction {
  const lids = parts(svg, "lid");
  const [iris] = parts(svg, "iris");
  const [pupil] = parts(svg, "pupil");
  const [shine] = parts(svg, "shine");
  const [lashes] = parts(svg, "lashes");
  let x = 0;
  let y = 0;
  let dilated = 0;
  let blink = 1; // progress, 1 is done
  let nextBlink = 3;

  return {
    press: () => {
      blink = 0;
    },
    step({ active, pointer, dt }) {
      let lookX = 0;
      let lookY = 0;
      if (pointer) {
        const distance = Math.hypot(pointer.dx, pointer.dy) || 1;
        const reach = Math.min(1, distance / 160);
        lookX = (pointer.dx / distance) * reach * 13;
        lookY = (pointer.dy / distance) * reach * 8;
      }
      x = ease(x, lookX, 14, dt);
      y = ease(y, lookY, 14, dt);
      dilated = ease(dilated, active ? 1 : 0, 9, dt);
      const moving = active || x !== lookX || y !== lookY || dilated !== 0;

      if (moving) nextBlink -= dt;
      if (nextBlink < 0) {
        nextBlink = 2.5 + Math.random() * 3;
        blink = 0;
      }
      blink = Math.min(1, blink + dt / BLINK_S);
      const shut = blink < 1 ? Math.sin(blink * Math.PI) : 0;

      iris.setAttribute("transform", `translate(${round(x)} ${round(y)})`);
      shine.setAttribute("transform", `translate(${round(x * 0.75)} ${round(y * 0.75)})`);
      pupil.setAttribute("rx", `${round(11 + dilated * 5)}`);
      pupil.setAttribute("ry", `${round(17 + dilated * 5)}`);
      for (const lid of lids) lid.setAttribute("d", eyelidPath(shut));
      lashes.setAttribute("transform", `translate(0 8) scale(1 ${round(1 - shut * 1.55)}) translate(0 -8)`);
      return moving || blink < 1;
    },
  };
}

const STRIDE_FRAMES = 20;
const LOOK_FRAMES = 8;
const STRIDE_S = 1.3;

// Everyone keeps walking on their phones. One of them notices you and looks up.
function crowd(svg: SVGSVGElement, calm: boolean): Reaction {
  const [group] = parts(svg, "crowd");
  const drawn = new Map<string, string>();
  let up = 0;
  let walked = 0; // 0 to 1 through a stride
  let shown = "0 0";

  return {
    step({ active, dt }) {
      const target = active ? 1 : 0;
      up = ease(up, target, 10, dt);
      if (!calm && (active || walked > 0)) {
        walked += dt / STRIDE_S;
        // Once you leave, they finish the stride they're on.
        if (walked >= 1) walked = active ? walked % 1 : 0;
      }
      const stride = Math.floor(walked * STRIDE_FRAMES);
      const look = Math.round(up * LOOK_FRAMES);
      const pose = `${stride} ${look}`;
      if (pose !== shown) {
        shown = pose;
        if (!drawn.has(pose)) drawn.set(pose, crowdMarkup(stride / STRIDE_FRAMES, look / LOOK_FRAMES));
        group.innerHTML = drawn.get(pose)!;
      }
      return up !== target || (!calm && (active || walked > 0));
    },
  };
}

const COUNT_S = 0.8;
const BRAID_DEG = 30; // every this many degrees of spin, the rings line up into a braid again

// Three seconds of attention, then it's gone.
function stamp(svg: SVGSVGElement, calm: boolean): Reaction {
  const rings = parts(svg, "ring");
  const iris = parts(svg, "iris");
  const [eyeball] = parts(svg, "eye");
  const [label] = parts(svg, "label");
  let elapsed = 0;
  let spin = 0;
  let shut = 0;

  return {
    press: () => {
      elapsed = 0;
    },
    step({ active, lift, dt }) {
      elapsed = active ? elapsed + dt : 0;
      const left = 3 - Math.floor(elapsed / COUNT_S);
      const text = left > 0 ? `${left} sec` : "gone";
      if (label.textContent !== text) label.textContent = text;

      if (!calm && active && left > 0) spin += dt * lift * 60;
      const rest = Math.ceil(spin / BRAID_DEG) * BRAID_DEG;
      if (!active) spin = ease(spin, rest, 5, dt);
      shut = ease(shut, left > 0 ? 0 : 1, 16, dt);
      rings.forEach((ring, i) => ring.setAttribute("transform", `rotate(${round((spin / 3) * (i % 2 ? -1 : 1))} 62 63)`));
      iris.forEach((ring, i) => ring.setAttribute("transform", `rotate(${round(spin * (i % 2 ? -1 : 1))} 62 63)`));
      eyeball.setAttribute("transform", `translate(0 63) scale(1 ${round(1 - shut * 0.95)}) translate(0 -63)`);
      return active || lift > 0 || shut !== 0 || spin !== rest;
    },
  };
}

// The bulge follows the pointer. Press it and it dents, then springs back.
function bulge(svg: SVGSVGElement): Reaction {
  const [checker] = parts(svg, "checker");
  const [ball] = parts(svg, "ball");
  let x = 0;
  let y = 0;
  let strength = 1;
  let speed = 0;

  return {
    press: () => {
      speed = -17;
    },
    step(frame) {
      const targetX = frame.active ? frame.x * 0.62 : 0;
      const targetY = frame.active ? frame.y * 0.62 : 0;
      x = ease(x, targetX, 12, frame.dt);
      y = ease(y, targetY, 12, frame.dt);
      speed += ((1 - strength) * 170 - speed * 9) * frame.dt;
      strength += speed * frame.dt;
      const settled = Math.abs(speed) < 0.02 && Math.abs(1 - strength) < 0.004;
      if (settled) {
        strength = 1;
        speed = 0;
      }
      checker.setAttribute("d", checkerPath(x, y, strength));
      // The shading flattens with the bulge.
      ball.setAttribute("transform", `translate(${round(72 + x * 72)} ${round(72 + y * 72)})`);
      ball.setAttribute("opacity", `${round(Math.max(0, Math.min(1, strength)))}`);
      return !settled || x !== targetX || y !== targetY;
    },
  };
}

// It keeps scrolling, and is slow to let go.
function scroll(svg: SVGSVGElement, calm: boolean): Reaction {
  const [spiral] = parts(svg, "spiral");
  const [foil] = parts(svg, "foil");
  let angle = 0;
  let speed = 0; // degrees per second

  return {
    press: () => {
      if (!calm) speed = 900;
    },
    step({ active, lift, x, y, dt }) {
      speed = ease(speed, active && !calm ? 260 : 0, active ? 3 : 1.6, dt);
      if (!active && speed < 2) speed = 0;
      angle = (angle - speed * dt) % 360;
      spiral.setAttribute("transform", `rotate(${round(angle)} 72 94)`);
      foil.setAttribute(
        "gradientTransform",
        `rotate(${round(lift * x * 50)} .5 .5) translate(${round(lift * y * 0.3)} 0)`,
      );
      return active || speed > 0 || lift > 0;
    },
  };
}

const LOW = 3;
const FULL = 12;

function barState(cells: number) {
  if (cells >= FULL) return { text: "fully yours", cell: "#5fe08a", label: "#a5f0bd" };
  if (cells > 9) return { text: "recovering", cell: "#5fe08a", label: "#a5f0bd" };
  if (cells > 5) return { text: "recovering", cell: "#ffc24a", label: "#ffdc97" };
  if (cells > LOW) return { text: "oh, hello", cell: "#ff3b5c", label: "#ff8fa3" };
  return { text: "critically low", cell: "#ff3b5c", label: "#ff8fa3" };
}

// Pay attention and it fills up. Look away and it drains.
function bar(svg: SVGSVGElement): Reaction {
  const cells = parts(svg, "cell");
  const [label] = parts(svg, "label");
  let level = LOW;
  let shown = LOW;

  return {
    step({ active, dt }) {
      level = active ? Math.min(FULL, level + dt * 6.5) : Math.max(LOW, level - dt * 4);
      const filled = Math.round(level);
      if (filled !== shown) {
        shown = filled;
        const state = barState(filled);
        cells.forEach((cell, i) => cell.setAttribute("fill", i < filled ? state.cell : "none"));
        label.textContent = state.text;
        label.setAttribute("fill", state.label);
      }
      return level !== (active ? FULL : LOW);
    },
  };
}

const GLINT_S = 0.75;

// Light runs across the chrome and the sparkles turn.
function chrome(svg: SVGSVGElement, calm: boolean): Reaction {
  const [gradient] = parts(svg, "chrome");
  const sparkles = parts(svg, "sparkle");
  let glint = 1; // progress, 1 is done
  let wasActive = false;

  return {
    press: () => {
      if (!calm) glint = 0;
    },
    step({ active, lift, y, dt }) {
      if (active && !wasActive && !calm) glint = 0;
      wasActive = active;
      glint = Math.min(1, glint + dt / GLINT_S);
      const shine = Math.sin(glint * Math.PI);
      const turn = (1 - (1 - glint) ** 3) * 90;
      gradient.setAttribute("gradientTransform", `translate(0 ${round(shine * 420 + lift * y * 60)})`);
      sparkles.forEach((sparkle, i) => {
        const small = i % 2 === 1;
        sparkle.setAttribute(
          "transform",
          `rotate(${round(small ? -turn : turn)}) scale(${round(1 + shine * (small ? 0.45 : 0.3))})`,
        );
      });
      return active || glint < 1 || lift > 0;
    },
  };
}

export const REACTIONS: Record<StickerName, (svg: SVGSVGElement, calm: boolean) => Reaction> = {
  crowd,
  eye,
  stamp,
  bulge,
  scroll,
  bar,
  chrome,
};
