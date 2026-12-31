import { useId } from "react";
import { PROPS } from "@/components/props";
import { LOOKS } from "@/content/looks";
import { cn } from "@/lib/utils";

const PAPER = "M5 11 78 6l88 4 70-5 71 6-3 72 4 74-90 5-76-3-70 5-68-5 3-70Z";
const HOLD = "M5-40H307V11l-3 72 4 74-90 5-76-3-70 5-68-5 3-70Z";

function Prop({ name, x, y, k }: { name: string; x: number; y: number; k: number }) {
  const draw = PROPS[name];
  if (!draw) throw new Error(`Unknown prop: ${name}`);
  return <g transform={`translate(${x} ${y}) scale(${k})`}>{draw()}</g>;
}

function Nikita({ name, x, w }: { name: string; x: number; w: number }) {
  return <image href={`/nikitas/${name}.webp`} x={x} y={165 - w * 0.765} width={w} height={w} />;
}

export function Scene({ id, color, className }: { id: string; color: string; className?: string }) {
  const [who, ...rest] = LOOKS[id].split(" ");
  const clip = useId();
  return (
    <svg viewBox="0 0 312 168" className={cn("block h-auto w-full overflow-visible", className)} aria-hidden="true">
      <defs><clipPath id={clip}><path d={who === "painting" ? PAPER : HOLD} /></clipPath></defs>
      <path d={PAPER} fill={color} />
      <g clipPath={`url(#${clip})`}>
        {who === "painting" ? <image href="/nikitas/painting.webp" x="0" y="0" width="312" height="168" preserveAspectRatio="xMidYMid slice" /> : null}
        {who === "group" ? rest.map((n, i) => <Nikita key={n} name={n} x={-42 + i * 66} w={186} />) : null}
        {who === "pig" ? <image href="/nikitas/pig.webp" x="136" y="2" width="180" height="160" /> : null}
        {who.length === 3 && who !== "pig" ? <Nikita name={who} x={-34} w={226} /> : null}
      </g>
      {who === "pig" ? rest.map((n, i) => <Prop key={n} name={n} x={[14, 88][i]} y={[34, 78][i]} k={[0.95, 0.72][i]} />) : null}
      {who.length === 3 && who !== "pig" && rest.length === 1 ? <Prop name={rest[0]} x={176} y={28} k={1.18} /> : null}
      {who.length === 3 && who !== "pig" && rest.length === 2 ? <><Prop name={rest[0]} x={160} y={58} k={0.84} /><Prop name={rest[1]} x={230} y={26} k={0.7} /></> : null}
    </svg>
  );
}
