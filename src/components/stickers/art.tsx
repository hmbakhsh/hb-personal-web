import { checkerPath } from "./checker";
import { eyelidPath } from "./eyelid";
import { CROWD, crowdMarkup } from "./crowd";
import { smooth } from "./path";

// Static drawings. `data-part` marks what motion.ts moves. Ids are page-wide, so
// each sticker should appear once per page.

const INK = "#15101f";
const GREEN = "#17614a";
const CREAM = "#f1f6e4";

// Every sticker gets the same white edge, whatever size it was drawn at.
const EDGE = 5;

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const round = (v: number) => +v.toFixed(2);

// Printed vinyl: a white edge with a little thickness, art, and a sheen that
// slides as the sticker tilts.
function Vinyl({
  id,
  width,
  height,
  radius,
  scale,
  children,
}: {
  id: string;
  width: number;
  height: number;
  radius: number;
  scale: number;
  children: React.ReactNode;
}) {
  const edge = EDGE / scale;
  const art = { x: edge, y: edge, width: width - edge * 2, height: height - edge * 2, rx: radius - edge };
  return (
    <>
      <defs>
        <linearGradient id={`${id}-paper`} x2="0" y2="1">
          <stop offset=".6" stopColor="#fff" />
          <stop offset="1" stopColor="#dcdbe4" />
        </linearGradient>
        <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="1" y2=".55">
          <stop offset=".3" stopColor="#fff" stopOpacity="0" />
          <stop offset=".42" stopColor="#fff" stopOpacity=".26" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".12" />
          <stop offset=".52" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={id}>
          <rect {...art} />
        </clipPath>
      </defs>
      <rect width={width} height={height} rx={radius} fill={`url(#${id}-paper)`} />
      <g clipPath={`url(#${id})`}>
        {children}
        <rect
          className="sticker-sheen"
          x={-width}
          y={-height * 0.5}
          width={width * 3}
          height={height * 2}
          fill={`url(#${id}-sheen)`}
        />
      </g>
      <rect {...art} fill="none" stroke="#000" strokeOpacity=".22" strokeWidth={0.7 / scale} />
    </>
  );
}

function Crowd() {
  const shade = (id: string, from: string, to: string) => (
    <linearGradient id={`sticker-crowd-${id}`} gradientUnits="userSpaceOnUse" x1="0" y1="12" x2="0" y2="172">
      <stop stopColor={from} />
      <stop offset="1" stopColor={to} />
    </linearGradient>
  );
  return (
    <>
      <defs>
        {shade("edge", "#fff", "#dcdbe4")}
        {shade("body", "#2a2a35", "#08080b")}
        {shade("grey", "#fbfbf4", "#85858c")}
        {shade("teal", "#8ffbf2", "#1a9db4")}
      </defs>
      <g data-part="crowd" dangerouslySetInnerHTML={{ __html: crowdMarkup(0, 0) }} />
    </>
  );
}

const FRINGE =
  "M-8 -8H218V28C208 42 200 58 193 76C189 56 183 40 172 24C167 38 160 50 149 60C149 42 146 28 138 15C130 30 119 41 104 51C106 34 104 20 99 8C90 28 78 44 60 59C61 42 58 28 52 15C46 44 37 66 21 90C16 70 7 52 -8 44Z";
const LASHES =
  "M-55 13C-47 -23 -19 -48 10 -48C33 -48 49 -35 58 -15C63 -18 71 -22 79 -29C76 -19 70 -11 63 -5C69 -6 77 -8 85 -12C80 -3 73 2 65 5C70 7 76 8 82 7C73 13 62 13 53 8C46 -14 31 -30 8 -30C-19 -30 -39 -12 -55 13Z";

function AnimeEye() {
  return (
    <Vinyl id="sticker-eye" width={210} height={146} radius={34} scale={0.68}>
      <defs>
        <linearGradient id="sticker-eye-skin" x2="0" y2="1">
          <stop stopColor="#ffd9c6" />
          <stop offset="1" stopColor="#ffeadd" />
        </linearGradient>
        <linearGradient id="sticker-eye-hair" x2="0" y2="1">
          <stop stopColor="#ff8ec8" />
          <stop offset="1" stopColor="#f0438f" />
        </linearGradient>
        <linearGradient id="sticker-eye-white" x2="0" y2="1">
          <stop stopColor="#b9afdc" />
          <stop offset=".45" stopColor="#fff" />
        </linearGradient>
        <linearGradient id="sticker-eye-iris" x2="0" y2="1">
          <stop stopColor="#1f0d52" />
          <stop offset=".45" stopColor="#5a2be0" />
          <stop offset="1" stopColor="#c86bff" />
        </linearGradient>
        <radialGradient id="sticker-eye-glow" cy=".85" r=".6">
          <stop stopColor="#ffd3f6" />
          <stop offset=".55" stopColor="#ff9be9" stopOpacity=".75" />
          <stop offset="1" stopColor="#ff9be9" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sticker-eye-blush">
          <stop stopColor="#ff7d96" stopOpacity=".6" />
          <stop offset="1" stopColor="#ff7d96" stopOpacity="0" />
        </radialGradient>
        <clipPath id="sticker-eye-lid">
          <path data-part="lid" d={eyelidPath(0)} />
        </clipPath>
      </defs>
      <rect width="210" height="146" fill="url(#sticker-eye-skin)" />
      <ellipse cx="172" cy="122" rx="34" ry="17" fill="url(#sticker-eye-blush)" />
      <path d={FRINGE} transform="translate(3 10)" fill="#ee9b88" opacity=".6" />
      <g transform="translate(98 87) scale(1.14)">
        <path data-part="lid" d={eyelidPath(0)} fill="url(#sticker-eye-white)" />
        <g clipPath="url(#sticker-eye-lid)">
          <g data-part="iris">
            <ellipse cy="2" rx="28" ry="37" fill="url(#sticker-eye-iris)" />
            <ellipse cy="2" rx="28" ry="37" fill="url(#sticker-eye-glow)" />
            <g stroke="#f3d9ff" strokeWidth="1.5" strokeLinecap="round" opacity=".7">
              {range(9).map((i) => {
                const angle = ((22 + i * 17) * Math.PI) / 180;
                const [x, y] = [Math.cos(angle), Math.sin(angle)];
                return <path key={i} d={`M${round(x * 19)} ${round(2 + y * 25)}L${round(x * 23.5)} ${round(2 + y * 31.5)}`} />;
              })}
            </g>
            <ellipse data-part="pupil" cy="1" rx="11" ry="17" fill="#12082e" />
            <ellipse cy="2" rx="27" ry="36" fill="none" stroke="#1a0b42" strokeWidth="3.6" />
          </g>
          <path d="M-60 -50H60V-10Q8 -33 -60 14Z" fill="#2a1c5e" opacity=".34" />
          <g data-part="shine" fill="#fff">
            <ellipse cx="-10" cy="-14" rx="9.5" ry="12.5" transform="rotate(12 -10 -14)" />
            <ellipse cx="12" cy="17" rx="5" ry="6.5" />
            <circle cx="-14" cy="12" r="2.4" />
          </g>
        </g>
        <path data-part="lashes" d={LASHES} fill={INK} />
        <path d="M-27 35C-8 45 18 44 40 26C22 48 -8 50 -27 35Z" fill={INK} />
        <path d="M-32 -55C-10 -70 24 -71 48 -58C24 -66 -10 -65 -32 -55Z" fill="#a2553f" />
      </g>
      <path d={FRINGE} fill="url(#sticker-eye-hair)" stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
      <path
        d="M-8 22C4 14 10 22 20 30C28 20 38 8 50 4C58 12 70 14 82 6C94 0 100 4 110 14C120 14 128 6 138 6C150 8 154 16 164 16C172 10 180 12 190 24C198 20 206 14 218 10V0H-8Z"
        fill="#ffc6e4"
        opacity=".85"
      />
      <g fill="none" stroke="#b81f68" strokeWidth="1.8" strokeLinecap="round" opacity=".75">
        <path d="M14 38C20 48 21 60 20 70M68 28C72 34 70 42 67 47M112 24C114 30 112 36 109 40M190 34C194 42 194 52 193 60" />
      </g>
      <path
        d="M160 119l-5 10M169 119l-5 10M178 119l-5 10"
        fill="none"
        stroke="#f0566f"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </Vinyl>
  );
}

// A wavy ring. Pairs of these, waving opposite ways, braid into the engraved
// lace you see on stamps and banknotes.
function wavyRing(radius: number, wobble: number, waves: number, phase: number) {
  const steps = waves * 6;
  return smooth(
    range(steps).map((i) => {
      const angle = (i / steps) * 2 * Math.PI;
      const r = radius + wobble * Math.sin(waves * angle + phase);
      return [62 + r * Math.cos(angle), 63 + r * Math.sin(angle)];
    }),
    true,
  );
}

const STAMP_OUTLINE = (() => {
  const pitch = 10;
  const r = 3.1;
  const bites = (count: number, toPoint: (along: number) => string) =>
    range(count)
      .map((i) => {
        const centre = pitch * (i + 1);
        return `L${toPoint(centre - r)}A${r} ${r} 0 0 0 ${toPoint(centre + r)}`;
      })
      .join("");
  return `M2 2${bites(11, (v) => `${2 + v} 2`)}L122 2${bites(14, (v) => `122 ${2 + v}`)}L122 152${bites(11, (v) => `${122 - v} 152`)}L2 152${bites(14, (v) => `2 ${152 - v}`)}Z`;
})();

function ThreeSec() {
  return (
    <>
      <defs>
        <linearGradient id="sticker-stamp-paper" x2=".4" y2="1">
          <stop stopColor="#fffdf6" />
          <stop offset="1" stopColor="#ebe5d4" />
        </linearGradient>
        <radialGradient id="sticker-stamp-ink">
          <stop stopColor="#23805f" />
          <stop offset="1" stopColor="#0f4a37" />
        </radialGradient>
        <clipPath id="sticker-stamp-art">
          <rect x="14" y="14" width="96" height="98" rx="1.5" />
        </clipPath>
      </defs>
      <path d={STAMP_OUTLINE} fill="url(#sticker-stamp-paper)" stroke="#000" strokeOpacity=".16" strokeWidth=".8" />
      <g clipPath="url(#sticker-stamp-art)">
        <rect width="124" height="154" fill="url(#sticker-stamp-ink)" />
        <g fill="none" stroke={CREAM} strokeWidth="1.25" opacity=".9">
          {range(8).map((i) => (
            <path key={i} data-part="ring" d={wavyRing(43 + (i >> 1) * 9.5, 5.4, 18, (i % 2) * Math.PI)} />
          ))}
        </g>
        <g data-part="eye">
          <path d="M16 63Q62 16 108 63Q62 110 16 63Z" fill="#0f4a37" />
          <path d="M22 63Q62 23 102 63Q62 103 22 63Z" fill={CREAM} />
          <circle cx="62" cy="63" r="18.5" fill={GREEN} />
          <g fill="none" stroke={CREAM} strokeWidth="1.1">
            {range(4).map((i) => (
              <path key={i} data-part="iris" d={wavyRing(12.4 + (i >> 1) * 3, 1.7, 12, (i % 2) * Math.PI)} />
            ))}
          </g>
          <circle cx="62" cy="63" r="8" fill="#0a3527" />
          <circle cx="58.6" cy="59.2" r="2.7" fill="#fff" />
        </g>
      </g>
      <text data-part="label" x="13" y="138" fontSize="25" fontWeight="700" letterSpacing="-1.2" fill={GREEN}>
        3 sec
      </text>
    </>
  );
}

function Bulge() {
  return (
    <Vinyl id="sticker-bulge" width={144} height={144} radius={30} scale={0.72}>
      <defs>
        <radialGradient id="sticker-bulge-light" cx=".36" cy=".28" r=".75">
          <stop stopColor="#fff" stopOpacity=".62" />
          <stop offset=".34" stopColor="#fff" stopOpacity="0" />
          <stop offset=".62" stopColor="#1d0c5c" stopOpacity="0" />
          <stop offset="1" stopColor="#1d0c5c" stopOpacity=".62" />
        </radialGradient>
        <radialGradient id="sticker-bulge-shadow">
          <stop offset=".78" stopColor="#1d0c5c" stopOpacity=".5" />
          <stop offset="1" stopColor="#1d0c5c" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="144" height="144" fill="#f7f4ff" />
      <path data-part="checker" d={checkerPath(0, 0, 1)} fill="#7d5cf5" />
      <g data-part="ball" transform="translate(72 72)">
        <path
          d="M-74 6A74 74 0 1 0 74 6A74 74 0 1 0 -74 6ZM-58 0A58 58 0 1 1 58 0A58 58 0 1 1 -58 0Z"
          fillRule="evenodd"
          fill="url(#sticker-bulge-shadow)"
        />
        <circle r="58" fill="url(#sticker-bulge-light)" />
      </g>
    </Vinyl>
  );
}

const SPIRAL = smooth(
  range(100).map((i) => {
    const angle = i * 0.32;
    return [72 + 2.15 * angle * Math.cos(angle), 94 + 2.15 * angle * Math.sin(angle)];
  }),
);

function TheScroll() {
  return (
    <Vinyl id="sticker-scroll" width={144} height={198} radius={18} scale={0.8}>
      <defs>
        <linearGradient id="sticker-foil" data-part="foil" x1="0" y1="0" x2="1" y2="1">
          {["#ff9fd2", "#fff3fb", "#a9b8ff", "#7ff0e2", "#fffbd6", "#ffb48f", "#fff0f8", "#cf97ff", "#8fd0ff"].map((colour, i, all) => (
            <stop key={i} offset={round(i / (all.length - 1))} stopColor={colour} />
          ))}
        </linearGradient>
        <linearGradient id="sticker-scroll-card" x2="0" y2="1">
          <stop stopColor="#351063" />
          <stop offset="1" stopColor="#16052c" />
        </linearGradient>
        <radialGradient id="sticker-scroll-deep">
          <stop stopColor="#a63cff" />
          <stop offset=".5" stopColor="#4f14a0" />
          <stop offset="1" stopColor="#1c0640" />
        </radialGradient>
        <radialGradient id="sticker-scroll-core">
          <stop offset=".35" stopColor="#fff" />
          <stop offset=".55" stopColor="#ffc9fb" stopOpacity=".7" />
          <stop offset="1" stopColor="#ff8af5" stopOpacity="0" />
        </radialGradient>
        <clipPath id="sticker-scroll-art">
          <rect x="20" y="42" width="104" height="104" rx="6" />
        </clipPath>
      </defs>
      <rect width="144" height="198" fill="url(#sticker-foil)" />
      <rect x="13" y="13" width="118" height="172" rx="9" fill="url(#sticker-scroll-card)" stroke="#fff" strokeOpacity=".8" strokeWidth="1.2" />
      <g clipPath="url(#sticker-scroll-art)">
        <rect x="20" y="42" width="104" height="104" fill="url(#sticker-scroll-deep)" />
        <g data-part="spiral" fill="none" strokeLinecap="round">
          <path d={SPIRAL} stroke="#ff6bf0" strokeOpacity=".28" strokeWidth="10" />
          <path d={SPIRAL} stroke="#ff9df3" strokeWidth="5.4" />
          <path d={SPIRAL} stroke="#fff" strokeOpacity=".9" strokeWidth="1.6" />
        </g>
        <circle cx="72" cy="94" r="18" fill="url(#sticker-scroll-core)" />
      </g>
      <rect x="20" y="42" width="104" height="104" rx="6" fill="none" stroke="url(#sticker-foil)" strokeWidth="2.4" />
      <g fill="#fff">
        <text x="20" y="34" fontWeight="700" fontSize="18.5" letterSpacing="-.7">
          The Scroll
        </text>
        <text x="20" y="169" fontWeight="500" fontSize="15" letterSpacing="-.45" fill="#f3dcff">
          Has no bottom.
        </text>
      </g>
    </Vinyl>
  );
}

function AttentionBar() {
  return (
    <Vinyl id="sticker-bar" width={196} height={104} radius={15} scale={0.8}>
      <defs>
        <radialGradient id="sticker-bar-screen" cy=".35" r=".8">
          <stop stopColor="#3a2a86" />
          <stop offset="1" stopColor="#120a2b" />
        </radialGradient>
        <pattern id="sticker-bar-lines" width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="2" fill="#000" fillOpacity=".2" />
        </pattern>
      </defs>
      <rect width="196" height="104" fill="url(#sticker-bar-screen)" />
      <rect width="196" height="104" fill="url(#sticker-bar-lines)" />
      <path d="M18 43H178V47H182V69H178V73H18V69H14V47H18Z" fill="#fff" />
      <rect x="18" y="47" width="160" height="22" fill="#0c0719" />
      {range(12).map((i) => (
        <rect key={i} data-part="cell" x={21 + i * 13} y="50" width="11" height="16" fill={i < 3 ? "#ff3b5c" : "none"} />
      ))}
      <path d="M18 50H178V54H18Z" fill="#fff" fillOpacity=".3" />
      <path d="M18 62H178V66H18Z" fill="#000" fillOpacity=".22" />
      <g className="font-pixel" textAnchor="middle">
        <text x="99.5" y="34.5" fontSize="15" fill="#7a5cff">
          ATTENTION
        </text>
        <text x="98" y="33" fontSize="15" fill="#fff">
          ATTENTION
        </text>
        <text data-part="label" x="98" y="91" fontSize="10.5" fill="#ff8fa3">
          critically low
        </text>
      </g>
    </Vinyl>
  );
}

// The 36 Labs mark.
const THREE =
  "M582 171 580 176Q676 176 756.5 172.0Q837 168 896.0 154.0Q955 140 987.5 110.0Q1020 80 1020 27Q1020 -39 959.5 -83.0Q899 -127 787.0 -149.0Q675 -171 521 -171Q365 -171 256.5 -142.5Q148 -114 91.5 -59.0Q35 -4 35 77H286Q288 55 319.5 42.5Q351 30 404.0 24.5Q457 19 521 19Q640 19 697.5 28.5Q755 38 755 77Q755 115 685.0 124.0Q615 133 480 133H331V203H480Q579 203 636.0 208.5Q693 214 716.5 227.5Q740 241 740 263Q740 295 688.5 307.5Q637 320 526 320Q420 320 355.5 302.5Q291 285 287 252H38Q38 319 76.0 368.0Q114 417 181.5 448.5Q249 480 337.5 495.0Q426 510 526 510Q678 510 783.5 490.5Q889 471 944.5 432.0Q1000 393 1000 333Q1000 284 969.0 253.0Q938 222 882.0 204.5Q826 187 749.5 180.0Q673 173 582 171Z";
const SIX =
  "M692 440Q826 440 916.5 411.0Q1007 382 1052.5 331.0Q1098 280 1098 214Q1098 148 1047.0 95.0Q996 42 888.0 11.0Q780 -20 610 -20Q420 -20 291.0 4.0Q162 28 96.0 77.0Q30 126 30 202Q30 226 41.5 258.0Q53 290 92 325Q97 330 120.5 349.5Q144 369 179.0 397.5Q214 426 254.0 459.0Q294 492 333.0 524.0Q372 556 404.5 582.0Q437 608 456.5 624.0Q476 640 476 640H814L180 202L117 152Q195 222 260.5 276.0Q326 330 390.5 366.5Q455 403 527.5 421.5Q600 440 692 440ZM588 151Q714 151 781.0 167.0Q848 183 848 219Q848 252 781.0 271.0Q714 290 588 290Q446 290 363.0 271.0Q280 252 280 219Q280 183 363.0 167.0Q446 151 588 151Z";

const SPARKLES = [
  { x: 160, y: 33, r: 23 },
  { x: 33, y: 93, r: 14 },
];

function sparkle(r: number) {
  const q = +(r * 0.12).toFixed(2);
  return `M0 ${-r}Q${q} ${-q} ${r} 0Q${q} ${q} 0 ${r}Q${-q} ${q} ${-r} 0Q${-q} ${-q} 0 ${-r}Z`;
}

// The mark's contours overlap, so outlines are stacked underneath and the chrome goes on last.
function Chrome36() {
  const mark = (colour: string, strokeWidth = 0) => (
    <use href="#sticker-36" fill={colour} stroke={strokeWidth ? colour : "none"} strokeWidth={strokeWidth} />
  );
  const sparkles = (colour: string, strokeWidth: number) =>
    SPARKLES.map(({ x, y, r }) => (
      <g key={x} transform={`translate(${x} ${y})`}>
        <path data-part="sparkle" d={sparkle(r)} fill={colour} stroke={colour} strokeWidth={strokeWidth} />
      </g>
    ));
  return (
    <g strokeLinejoin="round">
      <defs>
        <g id="sticker-36" transform="translate(-6 -36) scale(1.98) translate(13.5 58) scale(.034 -.034)">
          <path d={THREE} />
          <path d={SIX} transform="translate(1015 0)" />
        </g>
        <linearGradient id="sticker-chrome" data-part="chrome" gradientUnits="userSpaceOnUse" x1="0" y1="640" x2="0" y2="-215">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".28" stopColor="#a9c3f5" />
          <stop offset=".47" stopColor="#eef4ff" />
          <stop offset=".5" stopColor="#3d4f93" />
          <stop offset=".68" stopColor="#8fa9ea" />
          <stop offset=".87" stopColor="#f3dcff" />
          <stop offset="1" stopColor="#fff" />
        </linearGradient>
      </defs>
      {mark("#fff", 430)}
      {sparkles("#fff", 13)}
      {mark("#1b2350", 200)}
      <circle cx="150" cy="42.5" r="6.5" fill="#1b2350" />
      {mark("#f4f7ff", 56)}
      {mark("url(#sticker-chrome)")}
      {sparkles("#1b2350", 4)}
      {sparkles("#fff", 0)}
    </g>
  );
}

// `scale` evens out the drawings, which were made at different sizes.
export const ART = {
  crowd: { Art: Crowd, ...CROWD, scale: 0.9 },
  eye: { Art: AnimeEye, width: 210, height: 146, scale: 0.68 },
  stamp: { Art: ThreeSec, width: 124, height: 154, scale: 0.8 },
  bulge: { Art: Bulge, width: 144, height: 144, scale: 0.72 },
  scroll: { Art: TheScroll, width: 144, height: 198, scale: 0.8 },
  bar: { Art: AttentionBar, width: 196, height: 104, scale: 0.8 },
  chrome: { Art: Chrome36, width: 192, height: 124, scale: 0.8 },
};

export type StickerName = keyof typeof ART;
