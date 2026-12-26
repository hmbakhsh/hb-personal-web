import { checkerPath } from "./checker";
import { eyelidPath } from "./eyelid";
import { figureMarkup } from "./figure";

// Static drawings. `data-part` marks what motion.ts moves. Ids are page-wide, so
// each sticker should appear once per page.

const INK = "#111014";
const GREEN = "#1f6b4f";
const CREAM = "#e9f2dc";

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

function DieCut({
  id,
  width,
  height,
  radius,
  children,
}: {
  id: string;
  width: number;
  height: number;
  radius: number;
  children: React.ReactNode;
}) {
  const shape = { x: 5, y: 5, width: width - 10, height: height - 10, rx: radius };
  return (
    <>
      <rect {...shape} fill="#fff" stroke="#fff" strokeWidth="9" strokeLinejoin="round" />
      <clipPath id={id}>
        <rect {...shape} />
      </clipPath>
      <g clipPath={`url(#${id})`}>{children}</g>
    </>
  );
}

function Sitting() {
  return <g data-part="figure" dangerouslySetInnerHTML={{ __html: figureMarkup(0) }} />;
}

function AnimeEye() {
  const outline = { fill: "none", stroke: INK, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <DieCut id="sticker-eye" width={210} height={146} radius={30}>
      <rect width="210" height="146" fill="#ffe1cf" />
      <path d="M0 0H220V34Q110 20 0 58Z" fill="#f3b9a4" />
      <g transform="translate(100 84) scale(1.12)">
        <clipPath id="sticker-eye-lid">
          <path data-part="lid" d={eyelidPath(0)} />
        </clipPath>
        <path data-part="lid" d={eyelidPath(0)} fill="#fff" />
        <g clipPath="url(#sticker-eye-lid)">
          <g data-part="iris">
            <ellipse cy="2" rx="27" ry="36" fill="#3a1f8f" />
            <ellipse cy="13" rx="23" ry="24" fill="#8f5bff" />
            <ellipse cy="24" rx="17" ry="12" fill="#ffa6ea" />
            <ellipse data-part="pupil" cy="1" rx="11" ry="17" fill={INK} />
            <ellipse cy="2" rx="27" ry="36" {...outline} strokeWidth="4" />
          </g>
          <path d="M-60 -50H60V-12Q8 -32 -60 12Z" fill="#4a3f7a" opacity=".32" />
          <g data-part="shine" fill="#fff">
            <ellipse cx="-9" cy="-15" rx="10" ry="12.5" />
            <ellipse cx="11" cy="18" rx="5.5" ry="6.5" />
            <circle cx="-13" cy="14" r="2.6" />
          </g>
        </g>
        <g data-part="lashes" fill={INK}>
          <path d="M-54 11Q-38 -41 8 -45Q46 -42 57 0L70 -9L60 -13L72 -25L55 -25L58 -38Q36 -56 6 -55Q-42 -51 -54 11Z M57 0L46 6Q38 -27 8 -30Q-28 -29 -46 8L-54 11Q-38 -41 8 -45Z" />
          <path d="M-54 11Q-40 -36 8 -44Q46 -40 57 2L46 6Q38 -28 8 -31Q-28 -29 -46 8Z" />
        </g>
        <path d="M-26 35Q2 45 34 28" {...outline} strokeWidth="3.4" />
        <path d="M-34 -50Q0 -72 42 -60" {...outline} strokeWidth="2.6" />
      </g>
      <path
        d="M-5 -5H215V22L186 60L176 24L150 46L140 16L104 38L98 10L60 44L52 14L24 74L-5 40Z"
        fill="#ff6fb0"
      />
      <path d="M-5 -5H215V6L186 30L170 8L140 14L104 16L60 18L24 36L-5 14Z" fill="#ffb1d6" />
      <path
        d="M-5 40L24 74L52 14L60 44L98 10L104 38L140 16L150 46L176 24L186 60L215 22"
        {...outline}
        strokeWidth="3"
      />
      <path
        d="M152 126l-4 10M159 126l-4 10M166 126l-4 10M173 126l-4 10"
        {...outline}
        stroke="#ff7f8f"
        strokeWidth="2.6"
      />
    </DieCut>
  );
}

// A circle with a wavy edge; stacks of these make the engraved look on the stamp.
function wavyRing(radius: number, wobble: number, waves: number, phase: number, steps: number) {
  const points = range(steps).map((i) => {
    const angle = (i / steps) * 2 * Math.PI;
    const r = radius + wobble * Math.sin(waves * angle + phase);
    return `${(62 + r * Math.cos(angle)).toFixed(1)} ${(63 + r * Math.sin(angle)).toFixed(1)}`;
  });
  return `M${points.join("L")}Z`;
}

function ThreeSec() {
  return (
    <>
      <mask id="sticker-stamp">
        <rect x="3" y="3" width="118" height="148" fill="#fff" />
        {range(12).map((i) => (
          <path key={i} d={`M${7 + i * 10} 3v0M${7 + i * 10} 151v0`} stroke="#000" strokeWidth="6.4" strokeLinecap="round" />
        ))}
        {range(15).map((i) => (
          <path key={i} d={`M3 ${7 + i * 10}h0M121 ${7 + i * 10}h0`} stroke="#000" strokeWidth="6.4" strokeLinecap="round" />
        ))}
      </mask>
      <clipPath id="sticker-stamp-art">
        <rect x="14" y="14" width="96" height="98" />
      </clipPath>
      <g mask="url(#sticker-stamp)">
        <rect width="124" height="154" fill="#f7f4ea" />
        <g clipPath="url(#sticker-stamp-art)">
          <rect width="124" height="154" fill={GREEN} />
          <g fill="none" stroke={CREAM} strokeWidth=".8">
            {range(9).map((i) => (
              <path key={i} data-part="ring" d={wavyRing(60 - i * 3.2, 5, 14, i * 0.45, 140)} />
            ))}
          </g>
          <g data-part="eye">
            <path d="M20 63Q62 20 104 63Q62 106 20 63Z" fill={CREAM} />
            <g fill="none" stroke={GREEN} strokeWidth=".9">
              {range(11).map((i) => (
                <path key={i} data-part="iris" d={wavyRing(20 - i * 1.15, 1.6, 9, i * 0.5, 72)} />
              ))}
            </g>
            <circle cx="62" cy="63" r="7.5" fill={GREEN} />
          </g>
        </g>
        <text data-part="label" x="14" y="136" fontSize="22" fontWeight="700" letterSpacing="-1" fill={GREEN}>
          3 sec
        </text>
      </g>
    </>
  );
}

function Bulge() {
  return (
    <DieCut id="sticker-bulge" width={144} height={144} radius={26}>
      <rect width="144" height="144" fill="#efeee6" />
      <path data-part="checker" d={checkerPath(0, 0, 1)} fill="#a48ef0" />
    </DieCut>
  );
}

const SPIRAL = `M72 88${range(189)
  .map((i) => {
    const angle = (i + 1) * 0.16;
    const r = 1.9 * angle;
    return `L${(72 + r * Math.cos(angle)).toFixed(1)} ${(88 + r * Math.sin(angle)).toFixed(1)}`;
  })
  .join("")}`;

function TheScroll() {
  return (
    <>
      <linearGradient id="sticker-foil" data-part="foil" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ffc4e1" />
        <stop offset=".2" stopColor="#c3ccff" />
        <stop offset=".38" stopColor="#aef3ea" />
        <stop offset=".52" stopColor="#fdfbe0" />
        <stop offset=".66" stopColor="#ffc7a8" />
        <stop offset=".82" stopColor="#e5b4ff" />
        <stop offset="1" stopColor="#b4dcff" />
      </linearGradient>
      <clipPath id="sticker-scroll-art">
        <rect x="20" y="40" width="104" height="98" rx="4" />
      </clipPath>
      <DieCut id="sticker-scroll" width={144} height={198} radius={13}>
        <rect width="150" height="210" fill="url(#sticker-foil)" />
        <rect x="13" y="13" width="118" height="172" rx="7" fill="#22083f" />
        <g clipPath="url(#sticker-scroll-art)" strokeLinecap="round" strokeLinejoin="round">
          <rect x="20" y="40" width="104" height="98" fill="#3b0d6e" />
          <g data-part="spiral" fill="none">
            <path d={SPIRAL} stroke="#ffb3f4" strokeWidth="5" />
            <path d={SPIRAL} stroke="#7a2bd1" strokeWidth="1.6" />
          </g>
          <circle cx="72" cy="88" r="7" fill="#fff" />
        </g>
        <rect x="20" y="40" width="104" height="98" rx="4" fill="none" stroke="#fff" strokeWidth="2" />
        <g fill="#fff" fontWeight="500" fontSize="13" letterSpacing="-.2">
          <text x="21" y="33" fontWeight="700" fontSize="16" letterSpacing="-.5">
            The Scroll
          </text>
          <text x="21" y="158">Has no bottom.</text>
          <text x="21" y="174">Has no mercy.</text>
        </g>
      </DieCut>
    </>
  );
}

function AttentionBar() {
  return (
    <DieCut id="sticker-bar" width={196} height={104} radius={4}>
      <rect width="196" height="104" fill="#1b1436" />
      <rect x="18" y="44" width="160" height="24" fill="#fff" />
      <rect x="22" y="48" width="152" height="16" fill={INK} />
      {range(12).map((i) => (
        <rect key={i} data-part="cell" x={25 + i * 12} y="51" width="9" height="10" fill={i < 3 ? "#ff3b5c" : "none"} />
      ))}
      <g className="font-pixel" textAnchor="middle">
        <text x="98" y="34" fontSize="13" fill="#fff">
          ATTENTION
        </text>
        <text data-part="label" x="98" y="88" fontSize="9" fill="#ff8fa3">
          critically low
        </text>
      </g>
    </DieCut>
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
  sitting: { Art: Sitting, width: 118, height: 150, scale: 0.8 },
  eye: { Art: AnimeEye, width: 210, height: 146, scale: 0.68 },
  stamp: { Art: ThreeSec, width: 124, height: 154, scale: 0.8 },
  bulge: { Art: Bulge, width: 144, height: 144, scale: 0.72 },
  scroll: { Art: TheScroll, width: 144, height: 198, scale: 0.8 },
  bar: { Art: AttentionBar, width: 196, height: 104, scale: 0.8 },
  chrome: { Art: Chrome36, width: 192, height: 124, scale: 0.8 },
};

export type StickerName = keyof typeof ART;
