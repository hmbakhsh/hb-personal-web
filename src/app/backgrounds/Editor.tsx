"use client";

import { createQueue, type Queue } from "./render";
import { createPreview } from "./preview";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";
import { paint, presets, preset, specs, type Version } from "./gradient";

import { paletteGroups, palettes } from "./palettes";

const paletteOptions = paletteGroups.map((group) => (
  <optgroup key={group.name} label={group.name}>
    {group.items.map(([name]) => (
      <option key={name}>{name}</option>
    ))}
  </optgroup>
));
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

function Thumbnail({ version, queue }: { version: Version; queue: Queue }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let stale = false;
    const timer = setTimeout(async () => {
      const image = await queue.run({
        width: 300,
        height: 169,
        version,
        png: false,
      });
      if (!stale && image && !(image instanceof Blob))
        ref.current?.getContext("2d")?.drawImage(image, 0, 0);
      if (image instanceof ImageBitmap) image.close();
    }, 80);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [version, queue]);
  return (
    <canvas
      aria-hidden
      width={300}
      height={169}
      ref={ref}
      className="aspect-video w-full rounded-md"
    />
  );
}

export default function Editor() {
  const [queue] = useState(createQueue);
  useEffect(() => queue.dispose, [queue]);
  const [doc, setDoc] = useState(() => ({
    active: 0,
    versions: presets.map((_, i) => preset(i)),
  }));
  const [history, setHistory] = useState<(typeof doc)[]>([]);
  const [panel, setPanel] = useState<(typeof panels)[number]>("Versions");
  const [size, setSize] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const preview = useRef<HTMLCanvasElement>(null);
  const { active, versions } = doc;
  const current = versions[active];
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = strip.current!;
    function wheel(e: WheelEvent) {
      if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY))
        return;
      e.preventDefault();
      const unit =
        e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientWidth : 1;
      el.scrollLeft += e.deltaY * unit;
    }
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, []);
  useEffect(() => {
    strip.current?.children[active]?.scrollIntoView({
      inline: "nearest",
      block: "nearest",
    });
  }, [active, panel]);
  const [width, height] = sizes[size];
  const [cpu, setCpu] = useState(false);
  const renderer = useRef<ReturnType<typeof createPreview>>(null);
  const dragFrame = useRef<number | null>(null);
  const lightInputs = useRef<(HTMLInputElement | null)[]>([]);
  const lightValues = useRef<(HTMLSpanElement | null)[]>([]);
  const draw = useCallback(
    (version: Version) => {
      const canvas = preview.current!;
      const w = Math.min(1536, Math.round((1536 * width) / height));
      const h = Math.round((w * height) / width);
      if (cpu) {
        paint(canvas, w, h, version);
        return;
      }
      renderer.current ??= createPreview(canvas);
      if (!renderer.current) setCpu(true);
      else renderer.current(w, h, version);
    },
    [width, height, cpu],
  );
  useEffect(() => {
    const frame = requestAnimationFrame(() => draw(current));
    return () => {
      cancelAnimationFrame(frame);
      if (dragFrame.current !== null) cancelAnimationFrame(dragFrame.current);
    };
  }, [current, draw]);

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
    if (patch.c) {
      const key = version.c.map((c) => c.slice(1)).join(" ");
      version.name =
        palettes.find(([, colors]) => colors === key)?.[0] ?? "Custom";
    }
    setDoc({
      active: i,
      versions: versions.map((v, j) => (j === i ? version : v)),
    });
  }
  function choose(name: string, i = active) {
    const colors = palettes.find(([n]) => n === name)![1];
    edit({ c: colors.split(" ").map((c) => "#" + c) }, i);
  }
  // Only the canvas and two light readouts change during a drag.
  // Commit the final position to React and undo history once on release.
  function move(e: PointerEvent<HTMLCanvasElement>, commit = false) {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (x: number) => Math.max(0, Math.min(1, x)) * 100;
    const v = [
      ...current.v.slice(0, 5),
      percent((e.clientX - rect.left) / rect.width),
      percent((e.clientY - rect.top) / rect.height),
    ];
    if (dragFrame.current !== null) cancelAnimationFrame(dragFrame.current);
    if (commit) {
      dragFrame.current = null;
      edit({ v });
      return;
    }
    dragFrame.current = requestAnimationFrame(() => {
      dragFrame.current = null;
      draw({ ...current, v });
      for (const i of [5, 6]) {
        const input = lightInputs.current[i];
        if (!input) continue;
        input.value = String(Math.round(v[i]));
        const value = lightValues.current[i];
        if (value) value.textContent = input.value + "%";
      }
    });
  }
  async function download() {
    setSaving(true);
    setError(false);
    try {
      const blob = await queue.run({
        width,
        height,
        version: current,
        png: true,
      });
      if (!(blob instanceof Blob)) throw new Error();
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
    <div className="grid h-full grid-rows-[auto_minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_22rem] lg:grid-rows-1 lg:gap-10">
      <div className="contents lg:block lg:[container-type:size]">
        <div>
          <canvas
            key={cpu ? "cpu" : "gpu"}
            ref={preview}
            aria-label="Wallpaper preview"
            style={{
              aspectRatio: width / height,
              maxWidth: "calc(" + width / height + " * var(--preview-height))",
            }}
            className="mx-auto w-full [--preview-height:29svh] lg:[--preview-height:min(48svh,calc(100cqh-215px))] cursor-grab touch-pan-y touch-pinch-zoom rounded-xl active:cursor-grabbing"
            onPointerDown={(e) => {
              if (e.pointerType === "touch") return;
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
            onPointerUp={(e) => move(e, true)}
            onPointerCancel={(e) => {
              if (e.pointerType !== "touch") move(e, true);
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
                onClick={() => setPanel(name)}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
        <div
          className={
            panel === "Versions"
              ? "-mx-1 overflow-y-auto overscroll-contain px-1 lg:overflow-visible"
              : "hidden lg:block"
          }
        >
          <div className={row + " !mt-5"}>
            <h2 className={heading}>Versions</h2>
            <div className="flex gap-4">
              <button
                className={action}
                disabled={!history.length}
                onClick={() => {
                  const previous = history[history.length - 1];
                  setDoc(previous);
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
          <div
            ref={strip}
            role="region"
            aria-label="Versions"
            tabIndex={0}
            className="-mx-1 flex gap-3 overflow-x-auto overscroll-x-contain scroll-px-1 p-1 [scrollbar-width:thin] [scrollbar-color:var(--line)_transparent]"
          >
            {versions.map((version) => {
              const i = version.i;
              return (
                <div key={i} className="w-[108px] shrink-0 lg:w-[116px]">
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
                    <Thumbnail queue={queue} version={version} />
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
                    {paletteOptions}
                  </select>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <div
        key={panel}
        role="region"
        aria-label="Wallpaper controls"
        className={`overflow-y-auto overscroll-contain px-2 ${panel === "Versions" ? "hidden lg:block" : ""}`}
      >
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
                ref={(el) => {
                  lightInputs.current[i] = el;
                }}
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
              <span
                ref={(el) => {
                  lightValues.current[i] = el;
                }}
                className="w-12 text-right font-mono text-xs text-[var(--grey-1)]"
              >
                {Math.round(current.v[i]) + (unit ?? "%")}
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
          <div className="sticky top-0 z-10 flex justify-between bg-[var(--bg)] py-2">
            {paletteGroups.map((group) => (
              <button
                key={group.name}
                title={group.name}
                aria-label={"Jump to " + group.name}
                onClick={() =>
                  document
                    .getElementById("family-" + group.name)
                    ?.scrollIntoView({ block: "start" })
                }
                className="grid size-8 place-items-center rounded-full hover:bg-[var(--line)]"
              >
                <span
                  style={{ background: group.swatch }}
                  className="size-5 rounded-full"
                />
              </button>
            ))}
          </div>
          {paletteGroups.map((group) => (
            <section
              key={group.name}
              id={"family-" + group.name}
              className="scroll-mt-12 pt-4 pb-3"
            >
              <h3 className="mb-3 text-sm font-medium">{group.name}</h3>
              <div className="grid grid-cols-3 gap-x-3 gap-y-4">
                {group.items.map(([name, colors]) => (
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
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
