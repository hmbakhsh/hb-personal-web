"use client";

import { createPreview } from "./preview";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  paint,
  palettes,
  presets,
  preset,
  specs,
  type Version,
} from "./gradient";

const panels = ["Versions", "Adjustments", "Palettes"] as const;
const sizes = [
  [3840, 2160],
  [4096, 2650],
  [3840, 3840],
  [2160, 3840],
];
const action =
  "font-mono text-[13px] text-[var(--grey-1)] hover:text-[var(--ink)] transition-colors disabled:opacity-40";
const heading =
  "font-mono text-[13px] uppercase tracking-[0.1em] text-[var(--grey-2)]";
const row = "mt-10 mb-3 flex items-center justify-between";
const random = (n: number) => Math.floor(Math.random() * n);

function Thumbnail({ version }: { version: Version }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const timer = setTimeout(() => paint(ref.current!, 300, 169, version), 80);
    return () => clearTimeout(timer);
  }, [version]);
  return (
    <canvas aria-hidden ref={ref} className="aspect-video w-full rounded-md" />
  );
}

export default function Editor() {
  const [doc, setDoc] = useState(() => ({
    active: 0,
    versions: presets.map((_, i) => preset(i)),
  }));
  const [history, setHistory] = useState<(typeof doc)[]>([]);
  const [panel, setPanel] = useState<(typeof panels)[number]>("Versions");
  const [size, setSize] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const editorRef = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLCanvasElement>(null);
  const { active, versions } = doc;
  const current = versions[active];
  const [width, height] = sizes[size];
  const [cpu, setCpu] = useState(false);
  const renderer = useRef<ReturnType<typeof createPreview>>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const canvas = preview.current!;
      const w = Math.min(1536, Math.round(1536 * width / height));
      const h = Math.round(w * height / width);
      if (cpu) {
        paint(canvas, w, h, current);
        return;
      }
      renderer.current ??= createPreview(canvas);
      if (!renderer.current) setCpu(true);
      else renderer.current(w, h, current);
    });
    return () => cancelAnimationFrame(frame);
  }, [current, width, height, cpu]);

  useEffect(() => {
    const canvas = preview.current!;
    const fallback = () => setCpu(true);
    canvas.addEventListener("webglcontextlost", fallback);
    return () => canvas.removeEventListener("webglcontextlost", fallback);
  }, []);

  function remember() {
    setHistory((h) => [...h.slice(-49), doc]);
  }
  function edit(patch: Partial<Version>, i = active, record = true) {
    if (record) remember();
    const version = { ...versions[i], ...patch };
    version.name =
      palettes.find(
        ([, colors]) => colors === version.c.map((c) => c.slice(1)).join(" "),
      )?.[0] ?? "Custom";
    setDoc({
      active: i,
      versions: versions.map((v, j) => (j === i ? version : v)),
    });
  }
  function choose(name: string, i = active) {
    const colors = palettes.find(([n]) => n === name)![1];
    edit({ c: colors.split(" ").map((c) => "#" + c) }, i);
  }
  function move(e: PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (x: number) => Math.max(0, Math.min(1, x)) * 100;
    edit(
      {
        v: [
          ...current.v.slice(0, 5),
          percent((e.clientX - rect.left) / rect.width),
          percent((e.clientY - rect.top) / rect.height),
        ],
      },
      active,
      false,
    );
  }
  async function download() {
    setSaving(true);
    setError(false);
    try {
      await new Promise((resolve) => setTimeout(resolve, 50));
      const canvas = document.createElement("canvas");
      paint(canvas, width, height, current);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve),
      );
      if (!blob) throw new Error();
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download =
        [
          "Drift",
          presets[active][0],
          current.name === presets[active][0] ? "" : current.name,
          width + "x" + height,
        ]
          .filter(Boolean)
          .join("-") + ".png";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
    } catch {
      setError(true);
    } finally {
      setSaving(false);
    }
  }
  return (
    <div
      ref={editorRef}
      className="lg:grid lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start lg:gap-12"
    >
      <div className="contents lg:sticky lg:top-5 lg:block">
        <div className="sticky top-0 z-10 [@media(max-height:450px)]:static bg-[var(--bg)] py-2 lg:static lg:py-0">
          <canvas
            key={cpu ? "cpu" : "gpu"}
            ref={preview}
            aria-label="Wallpaper preview"
            style={{
              aspectRatio: width / height,
              maxWidth: "calc(" + width / height + " * var(--preview-height))",
            }}
            className="mx-auto w-full [--preview-height:29svh] lg:[--preview-height:clamp(160px,100svh-275px,48svh)] cursor-grab touch-pan-y touch-pinch-zoom rounded-xl active:cursor-grabbing"
            onPointerDown={(e) => {
              if (e.pointerType === "touch") return;
              remember();
              e.currentTarget.setPointerCapture(e.pointerId);
              move(e);
            }}
            onPointerMove={(e) => {
              if (
                e.pointerType !== "touch" &&
                e.currentTarget.hasPointerCapture(e.pointerId)
              )
                move(e);
            }}
            onPointerUp={(e) => {
              if (e.pointerType === "touch") {
                remember();
                move(e);
              }
            }}
          />
          <div className="mt-3 flex items-center justify-between gap-1">
            <select
              aria-label="PNG size"
              className={action + " min-w-0 bg-[var(--bg)]"}
              value={size}
              onChange={(e) => setSize(+e.target.value)}
            >
              {sizes.map(([w, h], i) => (
                <option key={i} value={i}>
                  {w} × {h}
                  {i === 0 ? " · 4K" : ""}
                </option>
              ))}
            </select>
            <button
              className="rounded-full bg-[var(--ink)] px-4 py-2 text-sm font-medium text-[var(--bg)] hover:opacity-80"
              disabled={saving}
              onClick={download}
            >
              {saving ? "Rendering…" : "Export PNG ↓"}
            </button>
          </div>
          {error && <p role="alert">Export failed. Try another size.</p>}
          <div className="mt-1 flex justify-between border-b border-[var(--line)] lg:hidden">
            {panels.map((name) => (
              <button
                key={name}
                aria-pressed={panel === name}
                className="border-b-2 border-transparent py-3 text-sm text-[var(--grey-1)] aria-pressed:border-[var(--ink)] aria-pressed:text-[var(--ink)]"
                onClick={() => {
                  setPanel(name);
                  const editor = editorRef.current;
                  if (editor && editor.getBoundingClientRect().top < 0)
                    editor.scrollIntoView();
                }}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
        <div className={panel === "Versions" ? "block" : "hidden lg:block"}>
          <div className={row + " !mt-5"}>
            <h2 className={heading}>Versions</h2>
            <div className="flex gap-4">
              <button
                className={action}
                disabled={!history.length}
                onClick={() => {
                  setDoc(history[history.length - 1]);
                  setHistory(history.slice(0, -1));
                }}
              >
                Undo
              </button>
              <button className={action} onClick={() => edit(preset(active))}>
                Reset
              </button>
              <button
                className={action}
                onClick={() =>
                  edit({
                    v: [
                      random(181) - 90,
                      15 + random(86),
                      20 + random(65),
                      current.v[3],
                      current.v[4],
                      10 + random(81),
                      10 + random(81),
                    ],
                    seed: random(65536),
                  })
                }
              >
                Shuffle
              </button>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-x-3 gap-y-5 lg:grid-cols-6">
            {versions.map((version, i) => (
              <div key={i} className="min-w-0">
                <button
                  aria-pressed={i === active}
                  className="block w-full rounded-md aria-pressed:outline aria-pressed:outline-1 aria-pressed:outline-offset-2"
                  aria-label={presets[i][0]}
                  onClick={() => {
                    if (i !== active) {
                      remember();
                      setDoc({ ...doc, active: i });
                    }
                  }}
                >
                  <Thumbnail version={version} />
                </button>
                <select
                  className="mt-2 w-full truncate bg-[var(--bg)] py-1 text-[13px] text-[var(--grey-1)]"
                  aria-label={presets[i][0] + " palette"}
                  value={version.name}
                  onChange={(e) => choose(e.target.value, i)}
                >
                  <option disabled hidden>
                    Custom
                  </option>
                  {palettes.map(([name]) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div>
        <div className={panel === "Adjustments" ? "block" : "hidden lg:block"}>
          <div className={row + " !mt-5 lg:!mt-0"}>
            <h2 className={heading}>Adjustments</h2>
            <button
              className={action}
              onClick={() => edit({ c: [...current.c.slice(1), current.c[0]] })}
            >
              Cycle colours ↻
            </button>
          </div>
          <div className="mb-4 flex gap-1">
            {current.c.map((color, i) => (
              <input
                key={i}
                aria-label={
                  ["Highlight", "Bloom", "Mist", "Water", "Earth", "Shadow"][i]
                }
                type="color"
                className="h-9 min-w-0 flex-1 cursor-pointer bg-transparent [&::-webkit-color-swatch]:rounded [&::-webkit-color-swatch]:border-0"
                value={color}
                onClick={remember}
                onChange={(e) =>
                  edit(
                    {
                      c: current.c.map((c, j) =>
                        i === j ? e.target.value : c,
                      ),
                    },
                    active,
                    false,
                  )
                }
              />
            ))}
          </div>
          {specs.map(([label, min, max, unit], i) => (
            <label
              className="flex items-center gap-3 border-t border-[var(--line)] py-3 text-sm"
              key={label}
            >
              <span className="w-20">{label}</span>
              <input
                type="range"
                className="min-w-0 flex-1 cursor-pointer accent-[var(--ink)]"
                min={min}
                max={max}
                value={Math.round(current.v[i])}
                onPointerDown={remember}
                onKeyDown={(e) => {
                  if (!e.repeat && e.key !== "Tab") remember();
                }}
                onChange={(e) =>
                  edit(
                    {
                      v: current.v.map((v, j) =>
                        i === j ? +e.target.value : v,
                      ),
                    },
                    active,
                    false,
                  )
                }
              />
              <span className="w-12 text-right font-mono text-xs text-[var(--grey-1)]">
                {Math.round(current.v[i])}
                {unit ?? "%"}
              </span>
            </label>
          ))}
        </div>
        <div className={panel === "Palettes" ? "block" : "hidden lg:block"}>
          <div className={row + " !mt-5 lg:!mt-8"}>
            <h2 className={heading}>Palettes</h2>
            <button
              className={action}
              onClick={() => {
                const options = palettes.filter(
                  ([name]) => name !== current.name,
                );
                choose(options[random(options.length)][0]);
              }}
            >
              Random palette ↗
            </button>
          </div>
          <div className="grid grid-cols-3 gap-x-3 gap-y-4">
            {palettes.map(([name, colors]) => (
              <button
                key={name}
                onClick={() => choose(name)}
                aria-pressed={current.name === name}
                className="group text-left text-xs text-[var(--grey-1)] hover:text-[var(--ink)] aria-pressed:font-medium aria-pressed:text-[var(--ink)]"
              >
                <span className="mb-1.5 flex h-6 overflow-hidden rounded outline-offset-2 group-aria-pressed:outline group-aria-pressed:outline-2">
                  {colors.split(" ").map((c, i) => (
                    <i
                      key={i}
                      className="flex-1"
                      style={{ background: "#" + c }}
                    />
                  ))}
                </span>
                <span className="flex items-center justify-between">
                  {name}
                  {current.name === name && (
                    <svg
                      aria-hidden="true"
                      width="13"
                      height="13"
                      viewBox="0 0 16 16"
                      fill="none"
                    >
                      <path
                        d="M2.5 8.5 6 12l7.5-8"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
