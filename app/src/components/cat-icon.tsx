import { FlaskConical, HeartPulse, Landmark, Lightbulb, Smartphone, TrendingUp, Users, type LucideIcon } from "lucide-react";
import { catById } from "@/content/entries";

const ICONS: Record<string, LucideIcon> = { idea: Lightbulb, audience: Users, test: FlaskConical, product: Smartphone, growth: TrendingUp, network: Landmark, nerve: HeartPulse };

export function CatIcon({ id }: { id: string }) {
  const Icon = ICONS[id];
  return <Icon className="size-[1.05em] flex-none" style={{ color: catById[id].color }} strokeWidth={2.4} aria-hidden="true" />;
}
