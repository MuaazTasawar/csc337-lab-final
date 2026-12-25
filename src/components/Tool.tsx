import type { ReactNode } from "react";
import type { ToolKind } from "@/lib/types";

/** Rounded rectangle as path data, so each silhouette is a single path. */
const rr = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`;

const K = "#17150f";
const CASE = "#fbfaf6";
const GREY = "#c9c5b8";
const DARK = "#3b382f";
const RED = "#d92d14";
const LCD = "#cfe3c4";
const SCREEN = "#12302b";
const TRACE = "#7df0b2";

const Knob = ({ x, y, r = 5, fill = DARK }: { x: number; y: number; r?: number; fill?: string }) => (
  <>
    <circle cx={x} cy={y} r={r} fill={fill} />
    <path d={`M${x} ${y}V${y - r + 1}`} stroke="#fff" strokeWidth={1.5} />
  </>
);
const Dots = ({ x, y, n, gap, fill, r = 2.5 }: { x: number; y: number; n: number; gap: number; fill: string; r?: number }) =>
  Array.from({ length: n }, (_, i) => <circle key={i} cx={x + i * gap} cy={y} r={r} fill={fill} />);
const Box = ({ x, y, w, h, r = 1, fill }: { x: number; y: number; w: number; h: number; r?: number; fill: string }) => (
  <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} />
);

type Drawing = { /** from the hook to the instrument */ wire: string; shape: string; body: string; detail: ReactNode };

const DRAWINGS: Record<ToolKind, Drawing> = {
  oscilloscope: {
    wire: "M60 -8L30 27M60 -8L90 27",
    shape: rr(6, 26, 108, 68, 7) + rr(16, 90, 14, 10, 2) + rr(90, 90, 14, 10, 2),
    body: CASE,
    detail: (
      <>
        <Box x={13} y={33} w={62} h={46} r={4} fill={SCREEN} />
        <path d="M13 56H75M44 33V79M28 33V79M60 33V79M13 44H75M13 68H75" stroke="#2c5a50" strokeWidth={0.8} />
        <path d="M15 56C20 34 25 34 30 56S40 78 45 56S55 34 60 56S68 76 73 58" fill="none" stroke={TRACE} strokeWidth={2.4} strokeLinecap="round" />
        <Knob x={86} y={41} /><Knob x={103} y={41} /><Knob x={86} y={57} /><Knob x={103} y={57} />
        <Dots x={84} y={70} n={4} gap={7} fill={GREY} />
        <circle cx={26} cy={86.5} r={3.5} fill={GREY} stroke={K} /><circle cx={46} cy={86.5} r={3.5} fill={GREY} stroke={K} />
        <Box x={84} y={79} w={22} h={6} r={2} fill={RED} />
      </>
    ),
  },
  multimeter: {
    wire: "M60 -8L50 7M60 -8L70 7",
    shape: rr(32, 6, 56, 108, 11),
    body: RED,
    detail: (
      <>
        <path d={rr(38, 12, 44, 96, 7)} fill={DARK} />
        <Box x={43} y={18} w={34} h={20} r={2} fill={LCD} />
        <text x={74} y={34} textAnchor="end" fontSize={15} fontWeight={700} fill={K}>4.98</text>
        <circle cx={60} cy={64} r={18} fill="#575347" />
        <circle cx={60} cy={64} r={11} fill={K} />
        <path d="M60 64L69 52" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
        <Dots x={46} y={97} n={3} gap={14} fill={RED} r={4} />
        <Dots x={46} y={97} n={3} gap={14} fill={K} r={1.8} />
      </>
    ),
  },
  arduino: {
    wire: "M60 -8L34 29M60 -8L86 29",
    shape: rr(14, 28, 96, 64, 4) + rr(4, 35, 22, 18, 1) + rr(6, 72, 22, 14, 1),
    body: "#0d8389",
    detail: (
      <>
        <Box x={4} y={35} w={22} h={18} fill={GREY} />
        <Box x={6} y={72} w={22} h={14} fill={K} />
        <Box x={42} y={32} w={62} h={6} fill={K} /><Box x={50} y={82} w={54} h={6} fill={K} />
        <Dots x={46} y={35} n={10} gap={6} fill={GREY} r={1.2} /><Dots x={54} y={85} n={8} gap={6.5} fill={GREY} r={1.2} />
        <Box x={56} y={62} w={42} h={12} fill={K} /><Dots x={60} y={68} n={1} gap={0} fill="#575347" r={1.6} />
        <circle cx={36} cy={62} r={5} fill={GREY} /><Box x={34} y={42} w={8} h={8} fill={K} />
        <Dots x={92} y={50} n={2} gap={7} fill="#ffe28a" r={2} />
        <path d="M58 50a5 5 0 1 0 0 .1M68 50a5 5 0 1 0 0 .1" fill="none" stroke="#fff" strokeWidth={2} />
      </>
    ),
  },
  raspberry: {
    wire: "M60 -8L34 29M60 -8L86 29",
    shape: rr(8, 28, 96, 64, 7) + rr(92, 32, 22, 16, 1) + rr(92, 52, 22, 16, 1) + rr(92, 72, 22, 15, 1),
    body: "#2f8a4c",
    detail: (
      <>
        <Box x={92} y={32} w={22} h={16} fill={GREY} /><Box x={92} y={52} w={22} h={16} fill={GREY} /><Box x={92} y={72} w={22} h={15} fill={GREY} />
        <path d="M94 40H112M94 60H112" stroke={K} strokeWidth={1.5} />
        <Box x={20} y={31} w={62} h={8} fill={K} />
        <Dots x={24} y={33.5} n={12} gap={5} fill="#f2b500" r={1.1} /><Dots x={24} y={37} n={12} gap={5} fill="#f2b500" r={1.1} />
        <Box x={36} y={48} w={22} h={22} r={2} fill={GREY} /><Box x={66} y={50} w={16} h={18} fill={K} />
        <Box x={18} y={84} w={12} h={8} fill={GREY} /><Box x={38} y={85} w={10} h={7} fill={GREY} /><Box x={54} y={85} w={10} h={7} fill={GREY} />
        <circle cx={15} cy={35} r={2.4} fill="#ffe28a" /><circle cx={15} cy={85} r={2.4} fill="#ffe28a" />
      </>
    ),
  },
  soldering: {
    wire: "M60 -8L22 55M60 -8L52 55",
    shape: `${rr(6, 54, 60, 50, 7)}${rr(72, 92, 42, 12, 4)}M101 8L114 13L98 56L99 62L93 65L86 90L82 89L86 62L83 57L87 53Z`,
    body: CASE,
    detail: (
      <>
        <path d="M107 10C104 -4 78 2 66 20S48 40 46 54" fill="none" stroke={K} strokeWidth={3.5} />
        <path d="M101 8L114 13L98 56L87 53Z" fill={K} /><path d="M83 57L87 53L98 56L99 62L93 65L86 62Z" fill={RED} />
        <path d="M86 62L93 65L86 90L82 89Z" fill={GREY} />
        <Box x={72} y={92} w={42} h={12} r={4} fill={DARK} /><Box x={78} y={94} w={30} h={5} r={2} fill="#f2b500" />
        <Box x={13} y={61} w={46} h={17} r={2} fill={K} />
        <text x={36} y={74.5} textAnchor="middle" fontSize={14} fontWeight={700} fill="#ff7a5e">350°</text>
        <Knob x={48} y={91} r={7} /><Box x={14} y={86} w={14} h={10} r={2} fill={RED} />
      </>
    ),
  },
  power: {
    wire: "M60 -8L30 21M60 -8L90 21",
    shape: rr(10, 20, 100, 76, 6) + rr(18, 92, 14, 9, 2) + rr(88, 92, 14, 9, 2),
    body: "#2c4a63",
    detail: (
      <>
        <Box x={18} y={28} w={39} h={22} r={2} fill={K} /><Box x={63} y={28} w={39} h={22} r={2} fill={K} />
        <text x={53} y={45} textAnchor="end" fontSize={16} fontWeight={700} fill="#ff7a5e">12.0</text>
        <text x={98} y={45} textAnchor="end" fontSize={16} fontWeight={700} fill={TRACE}>1.50</text>
        <Knob x={29} y={65} r={8} fill={CASE} /><Knob x={52} y={65} r={8} fill={CASE} />
        <path d="M29 65V58M52 65V58" stroke={K} strokeWidth={2} />
        <circle cx={76} cy={78} r={6} fill={K} /><circle cx={94} cy={78} r={6} fill={RED} />
        <circle cx={76} cy={78} r={2.4} fill={GREY} /><circle cx={94} cy={78} r={2.4} fill={GREY} />
        <Box x={22} y={80} w={14} h={9} r={2} fill={RED} /><Dots x={70} y={62} n={5} gap={7} fill="#7a97ad" r={2} />
      </>
    ),
  },
  generator: {
    wire: "M60 -8L26 35M60 -8L94 35",
    shape: rr(5, 34, 110, 54, 6) + rr(14, 84, 14, 10, 2) + rr(92, 84, 14, 10, 2),
    body: GREY,
    detail: (
      <>
        <Box x={12} y={41} w={50} h={28} r={3} fill={SCREEN} />
        <path d="M16 62V48H26V62H36V48H46V62H56V48" fill="none" stroke={TRACE} strokeWidth={2.4} />
        <Knob x={99} y={52} r={9} />
        <Dots x={70} y={46} n={3} gap={7.5} fill={CASE} r={3} /><Dots x={70} y={56} n={3} gap={7.5} fill={CASE} r={3} />
        <Dots x={18} y={78} n={5} gap={9} fill={DARK} r={3} />
        <circle cx={80} cy={77} r={5} fill={CASE} stroke={K} strokeWidth={1.5} /><circle cx={99} cy={77} r={5} fill={CASE} stroke={K} strokeWidth={1.5} />
      </>
    ),
  },
  microscope: {
    wire: "M60 -8L49 6",
    shape: `${rr(20, 98, 80, 13, 5)}M74 100V56Q74 44 60 44V30Q90 30 90 58V100Z${rr(34, 18, 30, 44, 5)}${rr(39, 5, 20, 16, 3)}${rr(41, 58, 16, 16, 3)}${rr(26, 82, 52, 7, 2)}`,
    body: CASE,
    detail: (
      <>
        <Box x={39} y={5} w={20} h={13} r={3} fill={K} /><Box x={34} y={28} w={30} h={6} fill={RED} />
        <Box x={41} y={62} w={16} h={12} r={3} fill={DARK} /><path d="M44 74H54L60 82H38Z" fill="#ffe28a" />
        <Box x={26} y={82} w={52} h={7} r={2} fill={DARK} />
        <circle cx={82} cy={72} r={8} fill={DARK} /><circle cx={82} cy={72} r={3} fill={GREY} />
        <Box x={20} y={104} w={80} h={7} r={3} fill={GREY} />
      </>
    ),
  },
  calipers: {
    wire: "M60 -8L24 49M60 -8L108 49",
    shape: `${rr(5, 48, 111, 14, 2)}M5 50V88L12 110L22 74V60ZM9 50L18 26L22 50Z${rr(36, 40, 46, 30, 4)}M36 66L30 88L36 110L52 82V66ZM36 42L30 26L48 42Z`,
    body: "#dcdad2",
    detail: (
      <>
        <path d="M84 62V56M88 62V58M92 62V56M96 62V58M100 62V56M104 62V58M108 62V56M112 62V58M26 62V57M30 62V57" stroke={K} strokeWidth={1.2} />
        <Box x={36} y={40} w={46} h={30} r={4} fill={DARK} /><Box x={41} y={45} w={36} h={14} r={2} fill={LCD} />
        <text x={74} y={56.5} textAnchor="end" fontSize={12} fontWeight={700} fill={K}>14.02</text>
        <Dots x={46} y={64.5} n={2} gap={9} fill={CASE} /><Dots x={71} y={64.5} n={1} gap={0} fill={RED} />
        <circle cx={78} cy={74} r={4} fill={K} />
      </>
    ),
  },
  printer: {
    wire: "M60 -8L30 9M60 -8L90 9",
    shape: rr(12, 8, 96, 102, 6),
    body: DARK,
    detail: (
      <>
        <Box x={21} y={16} w={78} h={66} r={3} fill="#e9e6db" />
        <Box x={21} y={32} w={78} h={6} fill={GREY} /><Box x={46} y={27} w={22} h={17} r={2} fill={K} /><path d="M53 44H61L57 51Z" fill="#f2b500" />
        <Box x={28} y={76} w={64} h={6} fill={K} />
        <path d="M43 76V60L57 53L71 60V76Z" fill={RED} /><path d="M57 53L71 60V76H57Z" fill="#a51f0c" />
        <Box x={20} y={89} w={36} h={14} r={2} fill={SCREEN} /><path d="M24 96H44" stroke={TRACE} strokeWidth={3} />
        <Knob x={88} y={96} r={7} fill={CASE} /><path d="M88 96V90" stroke={K} strokeWidth={2} />
      </>
    ),
  },
  logic: {
    wire: "M60 -8L40 17M60 -8L80 17",
    shape: rr(26, 16, 68, 50, 9) + Array.from({ length: 8 }, (_, i) => rr(30.5 + i * 7.7, 62, 5, 46, 1.5)).join(""),
    body: K,
    detail: (
      <>
        {["#8a5a2b", RED, "#ef7d1a", "#ffe28a", "#2f8a4c", "#2f6fc4", "#8b4fb3", GREY].map((c, i) => (
          <g key={c}>
            <Box x={30.5 + i * 7.7} y={66} w={5} h={30} fill={c} /><Box x={30.5 + i * 7.7} y={95} w={5} h={13} r={1.5} fill={K} />
          </g>
        ))}
        <path d={rr(26, 16, 68, 50, 9)} fill={DARK} />
        <path d="M34 34H42V26H50V34H62V26H66V34H76V26H86" fill="none" stroke={TRACE} strokeWidth={2.4} />
        <Box x={34} y={44} w={36} h={12} r={2} fill={CASE} /><circle cx={82} cy={50} r={4} fill={RED} />
      </>
    ),
  },
};

type Props = {
  kind: ToolKind;
  /** false leaves only the painted silhouette on the board */
  present?: boolean;
  /** draw the hook and the wire it hangs from */
  hung?: boolean;
  className?: string;
};

/** One instrument over its painted silhouette. Decorative: the text beside it carries the meaning. */
export function Tool({ kind, present = true, hung = false, className }: Props) {
  const { wire, shape, body, detail } = DRAWINGS[kind] ?? DRAWINGS.multimeter;
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true" style={{ overflow: "visible" }}>
      <path d={shape} fill="var(--color-shadow)" />
      <g className={present ? "tool-lift" : "tool-lift tool-gone"}>
        {hung && <path d={wire} stroke={K} strokeWidth={1.6} fill="none" />}
        <path d={shape} transform="translate(3 4)" fill="#6b4c00" opacity={0.35} />
        <path d={shape} fill={K} stroke={K} strokeWidth={4} strokeLinejoin="round" />
        <path d={shape} fill={body} />
        {detail}
      </g>
      {hung && <circle cx={60} cy={-8} r={3.6} fill={K} />}
    </svg>
  );
}
