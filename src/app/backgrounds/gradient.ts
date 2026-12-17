export const presets: [string, string, ...number[]][] = [
  [
    "Estuary",
    "ede6d8 eaa58a 9cb9b7 0b5965 5b7456 093219",
    0,
    24,
    48,
    42,
    67,
    14,
    30,
  ],
  [
    "Afterglow",
    "fff0bc ff8855 d98e9f 803e72 b74236 300e30",
    -26,
    76,
    38,
    33,
    54,
    66,
    48,
  ],
  [
    "Iris",
    "fce5ef e8acfa 939cea 4242a0 7584c4 191846",
    32,
    63,
    60,
    39,
    75,
    34,
    53,
  ],
  [
    "Dune",
    "fff2da f9c574 d5b598 a66545 ab7941 552a24",
    12,
    21,
    60,
    56,
    36,
    60,
    22,
  ],
  [
    "Fjord",
    "e4f4ff 9ce7df 609cca 124998 315679 071433",
    -42,
    62,
    30,
    37,
    60,
    24,
    65,
  ],
  [
    "Orchard",
    "fcf5b7 e6db65 a5c29e 367c68 78852f 133523",
    57,
    84,
    50,
    42,
    68,
    69,
    32,
  ],
  [
    "Halo",
    "fff2c9 f5a478 e8b8a9 a65574 8d515d 311a39",
    -14,
    28,
    50,
    36,
    48,
    25,
    35,
  ],
  [
    "Tide",
    "e6f9ec a3e7d1 83c4c8 17648a 447e83 082d46",
    9,
    51,
    44,
    38,
    66,
    68,
    35,
  ],
  [
    "Vortex",
    "fff2de ee98c8 a39ddf 443984 8558a0 231842",
    24,
    73,
    47,
    36,
    54,
    36,
    62,
  ],
  [
    "Canopy",
    "fff3c6 f7c076 b9cf99 588359 869748 163b2b",
    -9,
    38,
    45,
    41,
    55,
    67,
    30,
  ],
  [
    "Prism",
    "f6edff 98b9fb 939adf 3d50a2 6861a7 131b52",
    39,
    24,
    35,
    34,
    51,
    45,
    26,
  ],
  [
    "Satin",
    "fff3e2 ff9975 e28d72 922e43 c05749 401228",
    63,
    43,
    54,
    42,
    49,
    30,
    38,
  ],
];
export const palettes: string[][] = [
  ["Sea glass", "fff4dc f3b69c a9d4c9 438884 86a68c 254c47"],
  ["Rock pool", "eaf4ed f7cc93 83c7c6 086784 467475 092844"],
  ["Salt marsh", "f8ebcd e99879 bcbeb1 58797d 858756 344432"],
  ["Lichen", "f6f3cc d1e390 b4bfa1 617963 96833e 29382c"],
  ["Olive oil", "fff2bc f7be56 d3c890 887b38 798348 3b431c"],
  ["Porcelain", "fffaf2 e7c6ae c8d4dc 697f9b b3aba5 354353"],
  ["Rosewater", "fff3df f7a5ab eacbd5 ad708c c89285 633449"],
  ["Apricot", "fff0cc ff9470 f3bf94 d07659 cb8e65 753d3d"],
  ["Persimmon", "ffe4a0 ff6134 efab72 9b3c31 d44b24 49171d"],
  ["Claret", "ffe2c6 fc9781 b06c77 611e39 852d33 260e20"],
  ["Mulberry", "ffe6da e88aac a88bb2 653971 9a4867 27152e"],
  ["Lavender", "fff3ee ffbfb5 cdc9ed 887dc1 a593bb 4a466f"],
  ["Blue hour", "fff0df f5a788 8fa5cc 334693 596283 151e49"],
  ["Electric", "ebf7ff b7fa7b 728bfd 263ad1 6251c2 100f51"],
  ["Aurora", "deffe8 85ffd2 6599b8 293974 266e66 10182f"],
  ["Ember", "ffdca0 ff6a33 926359 372e39 743b2a 140f16"],
  ["Graphite", "eeeae3 c6bcb1 9fa4a7 424751 626261 17191d"],
  ["Moonlight", "dce8ef 9ab6da 536582 142038 323d54 060c19"],
  ...presets.map(([name, c]) => [name, c]),
];
export const specs: [string, number, number, string?][] = [
  ["Angle", -180, 180, "°"],
  ["Bend", 0, 100],
  ["Softness", 0, 100],
  ["Grain", 0, 100],
  ["Shimmer", 0, 100],
  ["Light X", 0, 100],
  ["Light Y", 0, 100],
];
export function preset(i: number) {
  const [name, c, ...v] = presets[i];
  return { i, name, c: c.split(" ").map((x) => "#" + x), v, seed: 13 };
}
export type Version = ReturnType<typeof preset>;
const clamp = (x: number) => Math.max(0, Math.min(1, x)),
  smooth = (x: number) => ((x = clamp(x)), x * x * (3 - 2 * x));
export function paint(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  w: number,
  h: number,
  s: Version,
) {
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!,
    im = ctx.createImageData(w, h),
    data = im.data;
  const [cream, rose, mist, sea, moss, pine] = s.c.map((hex) =>
    hex
      .slice(1)
      .match(/../g)!
      .map((v) => parseInt(v, 16)),
  );
  const [angle, bend, soft, grain, spark, lx, ly] = s.v;
  const a = (angle * Math.PI) / 180,
    co = Math.cos(a),
    si = Math.sin(a);
  let seed = s.seed;
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  // Interpolated noise keeps nearby pixels in the same glint.
  const tile = new Float32Array(65536);
  for (let k = 0; k < tile.length; k++) tile[k] = rand() - 0.5;
  function noise(x: number, y: number) {
    const ix = Math.floor(x),
      iy = Math.floor(y),
      a = smooth(x - ix),
      b = smooth(y - iy);
    const k = ix + iy * 256;
    return (
      (1 - b) * ((1 - a) * tile[k & 65535] + a * tile[(k + 1) & 65535]) +
      b * ((1 - a) * tile[(k + 256) & 65535] + a * tile[(k + 257) & 65535])
    );
  }
  let r: number, g: number, b: number;
  function mix(c: number[], t: number) {
    r += (c[0] - r) * t;
    g += (c[1] - g) * t;
    b += (c[2] - b) * t;
  }
  const blur = 0.35 + soft * 0.014,
    aspect = w / h,
    scale = Math.max(1, aspect / 1.6);
  for (let j = 0, p = 0; j < h; j++) {
    const Y = j / h - 0.5;
    for (let i = 0; i < w; i++) {
      const X = i / w - 0.5;
      let x = 0.5 + X * co - (Y * si) / aspect,
        y = 0.5 + Y * co + X * si * aspect;
      // Keep these coordinate transforms in sync with the GPU renderer.
      const dx0 = (x - 0.5) * aspect,
        dy0 = y - 0.5;
      switch (s.i) {
        case 6:
          y = 0.07 + Math.hypot(dx0 + 0.1, dy0 - 0.1) * 1.08;
          break;
        case 7:
          y += 0.235 * Math.sin(7 * x + 0.45);
          break;
        case 8: {
          const twist =
            (1.4 + bend * 0.036) * Math.exp(-3 * (dx0 * dx0 + dy0 * dy0));
          x = 0.5 + (dx0 * Math.cos(twist) - dy0 * Math.sin(twist)) / aspect;
          y = 0.5 + dx0 * Math.sin(twist) + dy0 * Math.cos(twist);
          break;
        }
        case 9:
          y += 0.22 - 1.15 * (x - 0.5) ** 2 * aspect;
          break;
        case 10:
          y = 0.16 + Math.abs(dy0) * 1.48;
          break;
        case 11:
          y = 0.5 + 0.38 * Math.sin(10 * dy0 + 2.6 * x) + 0.18 * dy0;
          break;
      }
      const u = x + (0.08 * Math.sin(6 * y + 2 * x) * bend) / 100;
      const v =
        y +
        (bend / 100) *
          (0.13 * Math.cos(5 * x + 1.2 * y) + 0.055 * Math.sin(8 * y + 4 * x)) +
        0.038 * x;
      r = mist[0];
      g = mist[1];
      b = mist[2];
      mix(sea, smooth(u * 0.79 + v * 0.16));
      mix(cream, smooth(0.88 - u * 2 - v));
      const edge = blur * (0.53 - 0.49 * smooth(u * 1.32));
      mix(moss, smooth(0.5 + (v - 0.26) / edge) * 0.94);
      mix(pine, smooth((v - 0.32) * 4) * smooth(u * 1.8) * 0.93);
      mix(
        cream,
        0.47 * smooth((u - 0.53) * 2.4) * Math.exp(-((v - 0.369) ** 2) / 0.008),
      );
      const lip = blur * (0.155 - 0.121 * smooth(u * 1.42));
      mix(mist, smooth(0.5 + (v - 0.63 + 0.095 * u) / lip));
      mix(sea, smooth((u - 0.34) * 1.65) * smooth((v - 0.545) / 0.11));
      mix(
        moss,
        smooth(0.5 + (v - 0.91 + 0.057 * Math.cos(6 * u)) / (0.31 * blur)),
      );
      mix(
        pine,
        smooth(
          0.5 + (v - 1.05 + 0.115 * Math.cos(6 * u + 1.1)) / (0.22 * blur),
        ) * 0.94,
      );
      const dx = ((X + 0.5 - lx / 100) * aspect) / scale,
        dy = Y + 0.5 - ly / 100;
      const across = dx * 0.67 - dy * 0.742,
        along = dx * 0.742 + dy * 0.67;
      // The warm band dissolves faster on its shaded side.
      const spread = 0.153 + 0.102 * smooth(0.5 + across * 3);
      const glow = Math.exp(
        -((across / spread) ** 2 + (along / 0.465) ** 2) / blur,
      );
      mix(rose, glow * 0.92);
      mix(
        cream,
        0.76 *
          Math.exp(
            -(((dx - 0.4) / 0.34) ** 2 + ((dy - 0.36) / 0.195) ** 2) / blur,
          ),
      );
      mix(
        cream,
        0.99 *
          Math.exp(
            -(((dx + 0.215) / 0.295) ** 2 + ((dy + 0.3) / 0.246) ** 2) / blur,
          ),
      );
      let n = (rand() + rand() + rand() - 1.5) * grain * 0.43;
      if (spark && Math.abs(dx) < 0.64 && Math.abs(dy) < 0.64) {
        const mask = Math.exp(
          -(((across + 0.032) / 0.155) ** 2 + ((along + 0.069) / 0.295) ** 2) /
            blur,
        );
        if (mask > 0.004) {
          const f = dx * 1293,
            t = dy * 1293;
          const warp = noise(f / 32, t / 32) * 4 + noise(f / 11, t / 10) * 2;
          const px = f + t * 0.14,
            py = t + f * 0.39 + warp;
          const ripple = Math.sin(
            py * 0.57 + noise(f / 49, t / 34) * 4 + noise(f / 13, t / 16) * 2,
          );
          const field =
            0.21 * ripple +
            1.57 * noise(px / 6.5, py / 3.8) +
            0.94 * noise(px / 3.1, py / 2.1) +
            0.38 * noise(px / 1.6, py / 1.4);
          const shine = smooth((field + 0.06 + (rand() - 0.5) * 0.48) / 1.12);
          const strength = (mask * spark) / 100;
          mix(cream, strength * shine * 0.81);
          mix(mist, strength * shine * 0.24);
          n += strength * (shine * 26 - 9 + field * 8);
        }
      }
      data[p++] = r + n;
      data[p++] = g + n;
      data[p++] = b + n;
      data[p++] = 255;
    }
  }
  ctx.putImageData(im, 0, 0);
}
