import { presets } from "./gradient";

type Palette = [name: string, colors: string];
type Group = { name: string; swatch: string; items: Palette[] };

function fromPreset(name: string): Palette {
  const preset = presets.find(([label]) => label === name)!;
  return [name, preset[1]];
}

export const paletteGroups: Group[] = [
  {
    name: "Teals",
    swatch: "#419d99",
    items: [
      ["Sea glass", "fff4dc f3b69c a9d4c9 438884 86a68c 254c47"],
      fromPreset("Tide"),
      ["Lagoon", "fffeda ffaa79 65e2cc 008e9f 207d72 052f43"],
      ["Rock pool", "eaf4ed f7cc93 83c7c6 086784 467475 092844"],
      fromPreset("Estuary"),
      ["Aurora", "deffe8 85ffd2 6599b8 293974 266e66 10182f"],
    ],
  },
  {
    name: "Blues",
    swatch: "#507fd9",
    items: [
      ["Glacier", "f9fff8 ffdac3 c2ebff 629ad0 88acbf 2a4a68"],
      fromPreset("Fjord"),
      ["Cobalt", "fffad6 ffab67 70b8ff 1749bf 23598c 071344"],
      fromPreset("Prism"),
      ["Blue hour", "fff0df f5a788 8fa5cc 334693 596283 151e49"],
      ["Moonlight", "dce8ef 9ab6da 536582 142038 323d54 060c19"],
    ],
  },
  {
    name: "Purples",
    swatch: "#9762c4",
    items: [
      ["Lavender", "fff3ee ffbfb5 cdc9ed 887dc1 a593bb 4a466f"],
      fromPreset("Iris"),
      fromPreset("Vortex"),
      ["Amethyst", "fff4fc e8a1ff b09afa 6534b3 9459a5 251046"],
      ["Mulberry", "ffe6da e88aac a88bb2 653971 9a4867 27152e"],
      ["Aubergine", "ffdcc9 f78a62 9e759d 54235e 693751 190e27"],
    ],
  },
  {
    name: "Pinks",
    swatch: "#db79a3",
    items: [
      ["Petal", "fffbed ffa6a7 f4d6e6 d490af bba2b4 724357"],
      ["Rosewater", "fff3df f7a5ab eacbd5 ad708c c89285 633449"],
      fromPreset("Halo"),
      ["Guava", "fffacc ff974a f79aab c83268 d46360 6a153b"],
      ["Fuchsia", "fff4e9 ffb578 f57acc b11575 9a4187 400e48"],
      ["Peony", "fff4e6 f5aa9b cb879d 852752 9c5e68 3a122a"],
    ],
  },
  {
    name: "Reds",
    swatch: "#c84844",
    items: [
      fromPreset("Satin"),
      ["Persimmon", "ffe4a0 ff6134 efab72 9b3c31 d44b24 49171d"],
      ["Poppy", "fff1c7 ffab50 f58364 c51e25 b03b35 4d091e"],
      fromPreset("Afterglow"),
      ["Claret", "ffe2c6 fc9781 b06c77 611e39 852d33 260e20"],
      ["Ember", "ffdca0 ff6a33 926359 372e39 743b2a 140f16"],
    ],
  },
  {
    name: "Oranges",
    swatch: "#ec9047",
    items: [
      ["Sorbet", "fffbea f8d554 ffc09e f47a46 e28e74 923d45"],
      ["Apricot", "fff0cc ff9470 f3bf94 d07659 cb8e65 753d3d"],
      ["Papaya", "fff6b2 ffdb48 fca662 e9551f bd6826 68232a"],
      fromPreset("Dune"),
      ["Copper", "fff0cd feb66f d49773 994523 945b41 43221e"],
      ["Terracotta", "ffe9c9 ff9174 c78163 a24c34 825849 43251f"],
    ],
  },
  {
    name: "Yellows",
    swatch: "#e0b73b",
    items: [
      ["Butter", "fffef0 fff185 f5e3ad d6ac4e cdb778 836138"],
      ["Lemon", "ffffeb d7fd80 ffee6a e7ae10 ada741 584712"],
      ["Marigold", "fffbe1 ff9940 ffdf72 e09c11 c77420 733d16"],
      ["Honey", "fff6d2 ffb878 f3cc71 bc7e21 b69453 623814"],
      ["Olive oil", "fff2bc f7be56 d3c890 887b38 798348 3b431c"],
      ["Ochre", "fff4c5 f4ac69 d8b156 9a6c24 88753c 46341b"],
    ],
  },
  {
    name: "Greens",
    swatch: "#699755",
    items: [
      fromPreset("Orchard"),
      fromPreset("Canopy"),
      ["Lichen", "f6f3cc d1e390 b4bfa1 617963 96833e 29382c"],
      ["Salt marsh", "f8ebcd e99879 bcbeb1 58797d 858756 344432"],
      ["Jade", "edffe6 ffd08c 69caa1 087957 3b9b63 062f28"],
      ["Pine", "e3f4d6 c8d86a 729d80 164637 416744 071f1a"],
    ],
  },
  {
    name: "Neutrals",
    swatch: "#989692",
    items: [
      ["Chalk", "ffffff fff1da eae7df c1bbb1 c9c6c0 85827f"],
      ["Porcelain", "fffaf2 e7c6ae c8d4dc 697f9b b3aba5 354353"],
      ["Sandstone", "fff9ed eac9a4 d1bfa9 958474 ad907b 50423c"],
      ["Cocoa", "f9e8cf d39571 a78b7b 574039 7c5747 25191a"],
      ["Graphite", "eeeae3 c6bcb1 9fa4a7 424751 626261 17191d"],
      ["Carbon", "f2f2f2 bcbcbc 898989 323232 535353 080808"],
    ],
  },
];
export const palettes = paletteGroups.flatMap((group) => group.items);
