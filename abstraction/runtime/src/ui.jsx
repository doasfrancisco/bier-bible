import { Users, FlaskConical, Smartphone, TrendingUp, Landmark, HeartPulse, Lightbulb, Layers } from "lucide-react";
import { catById, dateOf, sourceUrl } from "@/entries";
import { PROPS } from "@/art";
import { NikitaMark } from "@/nikita";

const ICONS = { idea: Lightbulb, audience: Users, test: FlaskConical, product: Smartphone, growth: TrendingUp, network: Landmark, nerve: HeartPulse, recipe: Layers };

export const cx = (...p) => p.filter(Boolean).join(" ");

export function CatIcon({ id }) {
  const Icon = ICONS[id];
  return <Icon className="cat-icon" style={{ color: catById[id]?.color || "currentColor" }} strokeWidth={2.4} aria-hidden="true" />;
}

export function Quote({ entry }) {
  return (
    <blockquote className="quote" cite={sourceUrl(entry)}>
      {entry.quote.split(/\n\s*\n/).map((p) => <p key={p}>{p}</p>)}
    </blockquote>
  );
}

export function Source({ entry }) {
  return <a className="source" href={sourceUrl(entry)} target="_blank" rel="noopener" aria-label={`Open the tweet of ${dateOf(entry)} on X`}>@nikitabier, {dateOf(entry)}</a>;
}

export { NikitaMark, PROPS };
