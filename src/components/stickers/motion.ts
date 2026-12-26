import type { StickerName } from "./art";
import { ease, REACTIONS, round, type Reaction } from "./reactions";

// Shared behaviour: stickers lift and tilt towards the pointer, make room for
// each other in a row, and peel and swing when dragged. One loop draws them
// all, and it stops as soon as nothing is moving.

const MAX_FRAME_S = 0.034;
const DRAG_THRESHOLD_PX = 5;
const TAP_HOLD_MS = 4200;
const TILT_DEG = 13;
// Room for a lifted sticker, so dragging to an edge never makes the page scroll.
const EDGE_PX = 20;

type Sticker = {
  el: HTMLElement;
  face: HTMLElement;
  row: Element | null;
  reaction: Reaction;
  hovered: boolean;
  lift: number;
  tiltX: number;
  tiltY: number;
  shift: number; // px, making room for a neighbour
  peel: number;
  grab: { x: number; y: number } | null; // pointer minus sticker position
  dragged: boolean;
  // Dragged position: where it should be, where it is, and its speed.
  toX: number;
  toY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  swing: number;
  swingSpeed: number;
  squash: number;
  squashSpeed: number;
};

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

// Folds the bottom right corner over and shows the paper back. The back is only
// made the first time a sticker is picked up.
function fold(sticker: Sticker, amount: number) {
  const { el, face } = sticker;
  let back = el.querySelector<HTMLElement>(".sticker-back");
  if (amount < 0.01) {
    face.style.clipPath = "";
    if (back) back.style.visibility = "hidden";
    return;
  }
  if (!back) {
    back = document.createElement("span");
    back.className = "sticker-back";
    const paper = document.createElement("span");
    paper.append(face.firstElementChild!.cloneNode(true));
    back.append(paper);
    el.append(back);
  }

  const width = el.offsetWidth;
  const height = el.offsetHeight;
  const diagonal = Math.hypot(width, height);
  // The fold line's normal, and how far along it the fold sits.
  const nx = height / diagonal;
  const ny = width / diagonal;
  const at = (width * nx + height * ny) * (1 - amount);
  const FAR = 900;
  const point = (across: number, along: number) =>
    `${round(nx * (at + across) - ny * along)}px ${round(ny * (at + across) + nx * along)}px`;
  const side = (across: number) =>
    `polygon(${point(0, FAR)}, ${point(0, -FAR)}, ${point(across, -FAR)}, ${point(across, FAR)})`;

  const paper = back.firstElementChild as HTMLElement;
  face.style.clipPath = side(-FAR);
  paper.style.clipPath = side(FAR);
  paper.style.transform = `matrix(${1 - 2 * nx * nx}, ${-2 * nx * ny}, ${-2 * nx * ny}, ${1 - 2 * ny * ny}, ${2 * at * nx}, ${2 * at * ny})`;
  back.style.visibility = "visible";
}

export function startStickers() {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const controller = new AbortController();
  const { signal } = controller;
  let pointer: { x: number; y: number } | null = null;
  let frame = 0;
  let last = 0;
  let topLayer = 10;
  let tapTimer: ReturnType<typeof setTimeout> | undefined;

  const stickers = [...document.querySelectorAll<HTMLElement>("[data-sticker]")].map((el): Sticker => {
    const face = el.querySelector<HTMLElement>(".sticker-face")!;
    return {
      el,
      face,
      row: el.closest("[data-sticker-row]"),
      reaction: REACTIONS[el.dataset.sticker as StickerName](face.querySelector("svg")!, calm),
      hovered: false,
      lift: 0,
      tiltX: 0,
      tiltY: 0,
      shift: 0,
      peel: 0,
      grab: null,
      dragged: false,
      toX: 0,
      toY: 0,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      swing: 0,
      swingSpeed: 0,
      squash: 0,
      squashSpeed: 0,
    };
  });

  const roomFor = (sticker: Sticker) => {
    if (calm || !sticker.row) return 0;
    const neighbour = stickers.find(
      (other) => other !== sticker && other.row === sticker.row && other.hovered && !other.grab && !other.toX && !other.toY,
    );
    if (!neighbour) return 0;
    const gap = sticker.el.offsetLeft - neighbour.el.offsetLeft;
    return Math.sign(gap) * Math.max(0, 13 - Math.abs(gap) * 0.045);
  };

  const move = (s: Sticker, dt: number) => {
    if (calm) {
      s.x = s.toX;
      s.y = s.toY;
      return false;
    }
    s.vx += ((s.toX - s.x) * 520 - s.vx * 36) * dt;
    s.vy += ((s.toY - s.y) * 520 - s.vy * 36) * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    const travelling = Math.abs(s.vx) + Math.abs(s.vy) > 1 || Math.abs(s.toX - s.x) + Math.abs(s.toY - s.y) > 0.2;
    if (!travelling) {
      s.x = s.toX;
      s.y = s.toY;
      s.vx = s.vy = 0;
    }

    s.swingSpeed += ((clamp(s.vx * 0.022, -24, 24) - s.swing) * 210 - s.swingSpeed * 13) * dt;
    s.swing += s.swingSpeed * dt;
    s.squashSpeed += (-s.squash * 420 - s.squashSpeed * 17) * dt;
    s.squash += s.squashSpeed * dt;
    const wobbling =
      Math.abs(s.swing) + Math.abs(s.swingSpeed) * 0.1 + Math.abs(s.squash) * 50 + Math.abs(s.squashSpeed) > 0.05;
    if (!wobbling) s.swing = s.swingSpeed = s.squash = s.squashSpeed = 0;
    return travelling || wobbling;
  };

  const draw = (s: Sticker, dt: number) => {
    const active = s.hovered || !!s.grab;
    const box = s.el.getBoundingClientRect();
    const dx = pointer ? pointer.x - box.left - box.width / 2 : 0;
    const dy = pointer ? pointer.y - box.top - box.height / 2 : 0;
    const x = clamp(dx / (box.width / 2), -1, 1);
    const y = clamp(dy / (box.height / 2), -1, 1);

    const liftTo = active ? 1 : 0;
    const tilt = s.hovered && !s.grab && !calm ? TILT_DEG : 0;
    const shiftTo = roomFor(s);
    s.lift = ease(s.lift, liftTo, 13, dt);
    s.tiltX = ease(s.tiltX, -y * tilt, 14, dt);
    s.tiltY = ease(s.tiltY, x * tilt, 14, dt);
    s.shift = ease(s.shift, shiftTo, 13, dt);
    s.peel = ease(s.peel, s.grab && s.dragged ? 0.24 : 0, 15, dt);
    const moving = move(s, dt);

    fold(s, s.peel);
    s.el.style.translate = s.x || s.y ? `${round(s.x)}px ${round(s.y)}px` : "";
    const resting = !moving && !s.lift && !s.shift && !s.tiltX && !s.tiltY;
    const scale = 1 + s.lift * (calm ? 0.06 : s.row ? 0.34 : 0.16);
    const transform = resting
      ? ""
      : `translateX(${round(s.shift)}px) perspective(420px) rotateX(${round(s.tiltX)}deg) rotateY(${round(s.tiltY)}deg) rotate(${round(s.swing)}deg) scale(${round(scale * (1 + s.squash))}, ${round(scale * (1 - s.squash))})`;
    for (const layer of s.el.children) (layer as HTMLElement).style.transform = transform;

    s.el.style.setProperty("--sheen", resting ? "" : `${round(s.tiltY / TILT_DEG)}`);

    const reacting = s.reaction.step({ active, lift: s.lift, x, y, pointer: pointer && { dx, dy }, dt });
    return reacting || !resting || s.lift !== liftTo || s.shift !== shiftTo || s.peel > 0 || !!s.grab;
  };

  const tick = (now: number) => {
    const dt = clamp((now - last) / 1000, 0.001, MAX_FRAME_S);
    last = now;
    let busy = false;
    for (const sticker of stickers) busy = draw(sticker, dt) || busy;
    frame = busy ? requestAnimationFrame(tick) : 0;
  };

  const wake = () => {
    if (frame || signal.aborted) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const raise = (sticker: Sticker) => {
    sticker.el.style.zIndex = String(++topLayer);
  };

  const focusOn = (sticker: Sticker | null) => {
    for (const other of stickers) other.hovered = other === sticker;
    if (sticker) raise(sticker);
    wake();
  };

  for (const s of stickers) {
    const { el } = s;

    el.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse" && !stickers.some((other) => other.grab)) focusOn(s);
    }, { signal });

    el.addEventListener("pointerleave", (e) => {
      if (e.pointerType !== "mouse" || s.grab) return;
      s.hovered = false;
      wake();
    }, { signal });

    el.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      e.preventDefault();
      s.grab = { x: e.clientX - s.toX, y: e.clientY - s.toY };
      s.dragged = false;
      el.setPointerCapture(e.pointerId);
      raise(s);
      wake();
    }, { signal });

    el.addEventListener("pointermove", (e) => {
      if (!s.grab) return;
      const x = e.clientX - s.grab.x;
      const y = e.clientY - s.grab.y;
      s.dragged ||= Math.hypot(x - s.toX, y - s.toY) > DRAG_THRESHOLD_PX;
      if (!s.dragged) return;
      el.dataset.dragging = "";
      const box = el.getBoundingClientRect();
      const home = box.left - s.x;
      s.toX = clamp(x, EDGE_PX - home, document.documentElement.clientWidth - box.width - home - EDGE_PX);
      const top = box.top - s.y;
      s.toY = clamp(y, EDGE_PX - top, document.documentElement.clientHeight - box.height - top - EDGE_PX);
    }, { signal });

    const release = (e: PointerEvent) => {
      if (!s.grab) return;
      s.grab = null;
      delete el.dataset.dragging;
      const touch = e.pointerType !== "mouse";
      if (!calm) s.squashSpeed = 2.3;
      if (!s.dragged && e.type === "pointerup") {
        s.reaction.press?.();
        if (touch) {
          focusOn(s.hovered ? null : s);
          clearTimeout(tapTimer);
          tapTimer = setTimeout(() => focusOn(null), TAP_HOLD_MS);
        }
      } else if (touch) {
        s.hovered = false;
      }
      wake();
    };
    el.addEventListener("pointerup", release, { signal });
    el.addEventListener("pointercancel", release, { signal });

    // Back to its place.
    el.addEventListener("dblclick", () => {
      s.toX = s.toY = 0;
      wake();
    }, { signal });
  }

  window.addEventListener("pointermove", (e) => {
    pointer = { x: e.clientX, y: e.clientY };
    wake();
  }, { signal });

  document.documentElement.addEventListener("pointerleave", () => {
    pointer = null;
    wake();
  }, { signal });

  document.addEventListener("pointerdown", (e) => {
    const onSticker = e.target instanceof Element && e.target.closest("[data-sticker]");
    if (e.pointerType !== "mouse" && !onSticker) focusOn(null);
  }, { signal });

  return () => {
    controller.abort();
    cancelAnimationFrame(frame);
    clearTimeout(tapTimer);
  };
}
