"use client"; // the drawings would otherwise be sent twice, as HTML and as page data

import { ART, type StickerName } from "./art";

// Decorative, so hidden from screen readers. StickerMotion brings it to life.
export default function Sticker({ name, tilt = 0 }: { name: StickerName; tilt?: number }) {
  const { Art, width, height, scale } = ART[name];
  return (
    <span
      aria-hidden
      data-sticker={name}
      className="sticker"
      style={
        {
          "--w": width * scale,
          "--h": height * scale,
          rotate: `${tilt}deg`,
        } as React.CSSProperties
      }
    >
      <span className="sticker-face">
        <svg viewBox={`0 0 ${width} ${height}`}>
          <Art />
        </svg>
      </span>
    </span>
  );
}
