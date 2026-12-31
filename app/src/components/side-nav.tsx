import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { CatIcon } from "@/components/cat-icon";
import { buttonVariants } from "@/components/ui/button";
import { CATEGORIES, ENTRIES, byId } from "@/content/entries";
import { RECIPES } from "@/content/recipes";
import { cn } from "@/lib/utils";

function NavLink({ to, className, children }: { to: string; className?: string; children: ReactNode }) {
  const { pathname } = useLocation();
  const card = pathname.startsWith("/tactic/") ? byId[pathname.slice(8)] : null;
  const here = card ? `/tactics/${card.cat}` : pathname;
  return (
    <Link
      to={to}
      aria-current={here === to ? "page" : undefined}
      className={cn(
        buttonVariants({ variant: "ghost" }),
        "group flex h-auto min-h-10 justify-start gap-[9px] rounded-lg border-0 px-2.5 py-0 text-[18px] leading-[1.15] font-normal whitespace-normal transition-none aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground",
        className,
      )}
    >
      {children}
    </Link>
  );
}

function Count({ n }: { n: number }) {
  return <span className="ml-auto text-[#62666c] lining-nums tabular-nums group-aria-[current=page]:text-[#d5d9dd] max-[900px]:ml-0.5">{n}</span>;
}

const heading = "mt-5 mb-1 px-2.5 text-[18px] font-bold italic max-[900px]:mt-4 max-[900px]:px-0";
const tactic = "max-[900px]:min-h-11 max-[900px]:bg-secondary";

export function SideNav() {
  return (
    <nav aria-label="Site" className="sticky top-0 h-screen overflow-y-auto bg-card px-3.5 pt-5 pb-6 [scrollbar-width:thin] max-[900px]:static max-[900px]:h-auto max-[900px]:px-4 max-[900px]:pt-3.5 max-[900px]:pb-[18px]">
      <Link to="/" className="flex items-center gap-2 px-1.5 text-[27px] leading-none font-bold tracking-[-.015em] max-[900px]:px-0">
        <img src="/logo.svg" alt="" width="62" height="62" className="flex-none" />
        <span>Bier Tactics</span>
      </Link>
      <NavLink to="/" className="mt-3.5 min-h-11 font-bold max-[900px]:bg-secondary max-[900px]:px-3">App Building System</NavLink>
      <h2 className={heading}>Recipes</h2>
      <ul className="max-[900px]:grid max-[900px]:grid-cols-2 max-[900px]:gap-1">
        {RECIPES.map((r) => (
          <li key={r.id}>
            <NavLink to={`/recipe/${r.id}`} className="min-h-12 pl-1">
              <img src={`/nikitas/${r.look}.webp`} alt="" className="size-[46px] flex-none rounded-[7px] bg-background object-cover object-[50%_40%]" />
              {r.title}
            </NavLink>
          </li>
        ))}
      </ul>
      <h2 className={heading}>Tactics</h2>
      <ul className="max-[900px]:flex max-[900px]:flex-wrap max-[900px]:gap-1.5">
        <li><NavLink to="/tactics/all" className={tactic}><span>All tactics</span><Count n={ENTRIES.length} /></NavLink></li>
        {CATEGORIES.map((c) => (
          <li key={c.id}>
            <NavLink to={`/tactics/${c.id}`} className={tactic}><CatIcon id={c.id} /><span>{c.name}</span><Count n={ENTRIES.filter((e) => e.cat === c.id).length} /></NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
