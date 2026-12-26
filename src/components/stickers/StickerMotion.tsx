"use client";

import { useEffect } from "react";
import { startStickers } from "./motion";

export default function StickerMotion() {
  useEffect(() => startStickers(), []);
  return null;
}
