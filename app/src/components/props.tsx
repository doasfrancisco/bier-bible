import type { ReactNode } from "react";

const INK = "#17151a";
const PAPER = "#fff";
const s = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round", fill: PAPER } as const;
const line = { ...s, fill: "none" };
const dark = { ...s, fill: INK };
const RED = "#d8404a";
const GOLD = "#f0b93a";
const BLUE = "#9fc0e4";
const GREEN = "#8fc460";

export const PROPS: Record<string, () => ReactNode> = {
  phone: () => <><rect x="24" y="6" width="50" height="88" rx="9" {...s} /><rect x="31" y="17" width="36" height="60" rx="2" {...s} fill={BLUE} /><path d="M44 86h10" {...line} /></>,
  heart: () => <><path d="M50 84C12 58 12 22 34 20c10 0 15 8 16 14 1-6 6-14 16-14 22 2 22 38-16 64Z" {...s} fill={RED} /><path d="M27 38c1-6 4-8 8-9" {...line} stroke={PAPER} /></>,
  coin: () => <><ellipse cx="50" cy="52" rx="32" ry="36" {...s} fill={GOLD} /><ellipse cx="50" cy="52" rx="21" ry="25" {...line} /><path d="M50 38v28M42 44h12M46 60h12" {...line} /></>,
  tomb: () => <><path d="M20 92V42a30 30 0 0 1 60 0v50Z" {...s} /><path d="M38 44l10 10m0-10L38 54M56 44l10 10m0-10L56 54M40 72h22" {...line} /><path d="M8 92h84" {...line} /></>,
  clock: () => <><path d="M26 22 12 32M74 22l14 10M32 82l-8 12M68 82l8 12" {...line} /><circle cx="50" cy="52" r="35" {...s} /><path d="M50 30v23l15 9" {...line} /><circle cx="50" cy="53" r="3" {...dark} /></>,
  funnel: () => <><path d="M10 26h80L60 58v32l-20-8V58Z" {...s} fill={BLUE} /><circle cx="28" cy="14" r="6" {...s} fill={RED} /><circle cx="52" cy="10" r="6" {...s} fill={GOLD} /><circle cx="73" cy="15" r="6" {...s} /></>,
  trap: () => <><path d="M10 70c4-34 76-34 80 0l-12-9-9 11-10-12-9 12-10-12-9 11-9-11Z" {...s} /><rect x="6" y="72" width="88" height="14" rx="4" {...s} fill={RED} /></>,
  paper: () => <><path d="M22 8h42l16 17v68H22Z" {...s} /><path d="M64 8v17h16M33 40h34M33 53h34M33 66h20" {...line} /><path d="M58 82c5-9 7 5 13-5" {...line} stroke={RED} /></>,
  giant: () => <><path d="M22 94V28h56v66Z" {...s} fill={BLUE} /><path d="M34 28V8h32v20" {...s} /><path d="M36 48h.1M62 48h.1" {...line} strokeWidth="8" /><path d="M36 68c8-6 20-6 28 0M10 94h80M22 54 8 72M78 54l14 18" {...line} /></>,
  bomb: () => <><circle cx="46" cy="60" r="32" {...dark} /><path d="M66 34l9-9c7-7 13 2 17-5" {...line} /><path d="M92 6v9M82 11l5 5M98 14l-4 6" {...line} stroke={RED} /><path d="M28 54c2-9 7-12 13-13" {...line} stroke={PAPER} /></>,
  wheel: () => <><circle cx="50" cy="50" r="40" {...s} fill={GOLD} /><circle cx="50" cy="50" r="27" {...s} /><circle cx="50" cy="50" r="7" {...dark} /><path d="M50 23v20M50 57v20M23 50h20M57 50h20" {...line} /></>,
  wedge: () => <><path d="M8 88 92 88 92 30Z" {...s} fill={GOLD} /><path d="M66 88V48" {...line} /><circle cx="78" cy="64" r="5" {...s} /><circle cx="52" cy="76" r="4" {...s} /></>,
  megaphone: () => <><path d="M14 40v24h16l42 22V18L30 40Z" {...s} fill={RED} /><path d="M30 40v24M32 65l6 24h12l-7-19M82 38l12-7M83 52h13M82 66l12 7" {...line} /></>,
  eye: () => <><path d="M4 52c22-36 70-36 92 0-22 34-70 34-92 0Z" {...s} /><circle cx="50" cy="51" r="19" {...s} fill={BLUE} /><circle cx="50" cy="51" r="8" {...dark} /><path d="M20 24l-7-10M50 15V3M80 24l7-10" {...line} /></>,
  checklist: () => <><rect x="16" y="12" width="68" height="82" rx="4" {...s} /><rect x="35" y="5" width="30" height="14" rx="4" {...s} fill={GOLD} /><path d="M27 37l5 5 9-10M27 58l5 5 9-10M27 79l5 5 9-10" {...line} stroke={RED} /><path d="M51 39h22M51 60h22M51 81h22" {...line} /></>,
  crowd: () => <>{[[18, 40], [50, 32], [82, 40]].map(([x, y], i) => <g key={x}><path d={`M${x - 16} 94c0-34 32-34 32 0Z`} {...s} fill={[RED, GOLD, GREEN][i]} /><circle cx={x} cy={y} r="14" {...s} /><path d={`M${x - 5} ${y - 2}h.1M${x + 5} ${y - 2}h.1`} {...line} strokeWidth="4.5" /><path d={`M${x - 5} ${y + 5}c3 3 7 3 10 0`} {...line} /></g>)}</>,
  lens: () => <><path d="M62 64 90 93" {...line} strokeWidth="11" /><circle cx="42" cy="42" r="32" {...s} fill={BLUE} /><path d="M25 39c1-10 7-15 14-16" {...line} stroke={PAPER} /></>,
  target: () => <><circle cx="50" cy="52" r="40" {...s} fill={RED} /><circle cx="50" cy="52" r="27" {...s} /><circle cx="50" cy="52" r="13" {...s} fill={RED} /><path d="M50 52 88 14M80 8v14h14" {...line} /></>,
  flag: () => <><path d="M24 95V6" {...line} strokeWidth="5" /><path d="M24 10c22-9 34 12 62 1L74 33l12 20c-26 11-40-9-62 0Z" {...s} fill={GREEN} /><path d="M8 95h36" {...line} /></>,
  map: () => <><path d="M6 22 34 10l32 12 28-12v68L66 90 34 78 6 90Z" {...s} fill={GREEN} /><path d="M34 10v68M66 22v68" {...line} /><path d="M50 62c-17-20-8-33 0-33s17 13 0 33Z" {...s} fill={RED} /></>,
  scales: () => <><path d="M50 12v78M28 92h44M14 28l72-8" {...line} /><path d="M14 28 3 58h24ZM86 20 74 50h24Z" {...s} /><path d="M2 58c4 12 22 12 26 0Z" {...s} fill={GOLD} /><path d="M72 50c4 12 22 12 26 0Z" {...s} fill={BLUE} /></>,
  door: () => <><path d="M16 94V8h54v86" {...dark} /><path d="M16 8l38 13v80L16 94Z" {...s} fill={RED} /><circle cx="44" cy="60" r="3.5" {...s} fill={GOLD} /><path d="M4 94h12M70 94h24" {...line} /></>,
  rocket: () => <><path d="M34 66C28 34 48 8 66 4c10 18 4 48-14 66Z" {...s} /><circle cx="54" cy="33" r="8" {...s} fill={BLUE} /><path d="M35 46 18 62l5 13 12-10ZM60 58l4 23-13 7-2-16Z" {...s} fill={RED} /><path d="M35 72c-8 5-10 13-9 21 8-1 15-5 18-14" {...s} fill={GOLD} /></>,
  bulb: () => <><path d="M36 68C6 44 26 8 50 8s44 36 14 60v9H36Z" {...s} fill={GOLD} /><path d="M37 86h26M42 95h16M42 46l8 7 8-7M50 53v22" {...line} /></>,
  chart: () => <><path d="M10 8v82h84" {...line} strokeWidth="4" /><path d="M18 24c10 46 24 43 34 44s26 0 38-1" {...line} stroke={RED} strokeWidth="5" /><path d="M20 78h.1M36 78h.1M52 80h.1M68 80h.1M84 80h.1" {...line} /></>,
  chair: () => <><path d="M26 92V8h48v84M26 58h48v14H26Z" {...s} fill={RED} /><path d="M36 20h28v24H36Z" {...s} fill={GOLD} /><path d="M18 50h14M68 50h14" {...line} strokeWidth="6" /></>,
  ladder: () => <><path d="M26 95 38 5M74 95 62 5M35 26h30M32 48h36M30 70h40" {...line} strokeWidth="5" /><circle cx="50" cy="14" r="8" {...s} fill={GOLD} /></>,
  hammer: () => <><path d="M46 38 54 38 58 96 42 96Z" {...s} fill={GOLD} /><rect x="12" y="8" width="76" height="33" rx="5" {...s} fill={BLUE} /><path d="M26 8v33M74 8v33" {...line} /></>,
  slot: () => <><rect x="8" y="14" width="74" height="78" rx="8" {...s} fill={RED} /><rect x="17" y="30" width="56" height="28" {...s} /><path d="M35 30v28M54 30v28M82 44h9V22" {...line} /><circle cx="91" cy="18" r="6" {...s} fill={GOLD} /><path d="M22 40h8l-5 12M41 40h8l-5 12M60 40h8l-5 12" {...line} /><path d="M30 76h30" {...line} strokeWidth="6" /></>,
  crown: () => <><path d="M10 80 6 28l24 20L50 12l20 36 24-20-4 52Z" {...s} fill={GOLD} /><path d="M12 68h76" {...line} /><circle cx="50" cy="58" r="5" {...s} fill={RED} /></>,
  plate: () => <><path d="M8 72h84c-4 12-14 16-22 16H30C22 88 12 84 8 72Z" {...s} /><path d="M18 70c0-44 64-44 64 0Z" {...s} fill={BLUE} /><circle cx="50" cy="32" r="5" {...s} fill={GOLD} /><path d="M30 60c1-10 6-14 12-16" {...line} stroke={PAPER} /></>,
  loop: () => <><path d="M82 38C70 8 26 8 17 42M18 62c12 30 56 30 65-4" {...line} strokeWidth="9" /><path d="M6 32l11 16 15-12M94 68 83 52 68 64" {...line} strokeWidth="6" /></>,
  plant: () => <><path d="M50 66V26" {...line} strokeWidth="4" /><path d="M50 42C22 44 18 24 18 16c22 0 32 10 32 26ZM50 30c0-18 12-26 32-26 0 18-10 28-32 26Z" {...s} fill={GREEN} /><path d="M24 64h52l-7 30H31Z" {...s} fill={RED} /></>,
  tv: () => <><path d="M34 4l16 18L68 4M24 92l-6 6M76 92l6 6" {...line} /><rect x="6" y="22" width="88" height="70" rx="9" {...s} fill={GOLD} /><rect x="16" y="32" width="54" height="50" rx="6" {...s} fill={BLUE} /><circle cx="43" cy="54" r="10" {...s} /><path d="M28 82c0-22 30-22 30 0" {...s} fill={RED} /><path d="M82 42h.1M82 56h.1" {...line} strokeWidth="8" /></>,
  lever: () => <><path d="M48 78 76 18" {...line} strokeWidth="7" /><circle cx="78" cy="15" r="11" {...s} fill={RED} /><path d="M18 92c0-34 60-34 60 0Z" {...s} fill={BLUE} /><path d="M8 92h84M20 50c4-14 12-22 24-27" {...line} strokeDasharray="1 8" /></>,
  bank: () => <><path d="M6 36 50 6l44 30Z" {...s} fill={GOLD} /><path d="M16 38h12v42H16ZM44 38h12v42H44ZM72 38h12v42H72Z" {...s} /><path d="M6 80h88v13H6Z" {...s} /><circle cx="50" cy="25" r="5" {...s} /></>,
  shield: () => <><path d="M50 5c14 11 28 13 38 13 2 40-10 64-38 77C22 82 10 58 12 18c10 0 24-2 38-13Z" {...s} fill={BLUE} /><path d="M33 50l12 13 23-27" {...line} strokeWidth="7" /></>,
  mic: () => <><rect x="33" y="4" width="34" height="54" rx="17" {...s} fill={RED} /><path d="M20 42c0 40 60 40 60 0M50 73v20M32 94h36M34 28h14M34 40h14" {...line} /></>,
  trash: () => <><path d="M20 30h60l-7 64H27Z" {...s} fill={BLUE} /><path d="M12 28h76M38 26V13h24v13M39 44l2 36M61 44l-2 36M50 44v36" {...line} /></>,
  book: () => <><path d="M50 22C36 10 18 10 6 14v68c14-4 32-2 44 8 12-10 30-12 44-8V14c-12-4-30-4-44 8Z" {...s} /><path d="M50 22v68M17 32c8-2 16 0 23 4M17 48c8-2 16 0 23 4M60 36c7-4 15-6 23-4" {...line} /><path d="M66 13v44l8-8 8 8V12" {...s} fill={RED} /></>,
};
