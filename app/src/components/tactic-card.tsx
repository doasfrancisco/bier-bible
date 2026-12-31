import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { Link } from "react-router";
import { CatIcon } from "@/components/cat-icon";
import { Scene } from "@/components/scene";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CONTEXT } from "@/content/context";
import { byId, catById, dateOf, sourceUrl, type Entry } from "@/content/entries";
import { useFlips } from "@/lib/flips";
import { cn } from "@/lib/utils";

const LONG = 330;
const excerpt = (text: string) => text.slice(0, LONG - 60).replace(/\s+\S*$/, "");

function Quote({ entry }: { entry: Entry }) {
  return (
    <blockquote cite={sourceUrl(entry)} className="space-y-[.6em]">
      {entry.quote.split(/\n\s*\n/).map((p) => <p key={p} className="whitespace-pre-line">{p}</p>)}
    </blockquote>
  );
}

function Source({ entry }: { entry: Entry }) {
  return (
    <footer className="mt-auto pt-2 text-[17px]">
      <a href={sourceUrl(entry)} target="_blank" rel="noopener" aria-label={`Open the tweet of ${dateOf(entry)} on X`} className="inline-flex min-h-9 items-center font-bold underline decoration-[1.5px] underline-offset-3 hover:decoration-[2.5px]">
        @nikitabier, {dateOf(entry)}
      </a>
    </footer>
  );
}

function CardLink({ id }: { id: string }) {
  const e = byId[id];
  return (
    <Link to={`/tactic/${id}`} className="group block leading-[1.15] font-bold">
      <Scene id={id} color={catById[e.cat].color} className="mb-[7px]" />
      <span className="underline-offset-3 group-hover:underline">{e.title}</span>
    </Link>
  );
}

function Picture({ id }: { id: string }) {
  if (id === "derisk") return <img className="mt-3.5 aspect-[1.13] w-full rounded-lg object-cover" src="/pictures/derisk.webp" alt="Diagram from the tweet. The interaction model changes. Inbox and notifications, navigation, registration flow, invitation and sharing system, and friendfinder with social graph are reusable." loading="lazy" />;
  if (id === "characters") return <img className="mt-3.5 w-full rounded-lg" src="/pictures/characters.webp" alt="Concrete wheel stops in a parking lot" loading="lazy" />;
  if (id === "counter")
    return (
      <Link to="/" aria-label="Watch the video from this tweet" className="relative mt-3.5 block">
        <img className="aspect-[1.35] w-full rounded-lg object-cover object-[50%_45%]" src="/pictures/poster.jpg" alt="" loading="lazy" />
        <span aria-hidden="true" className="absolute top-1/2 left-1/2 -translate-x-[38%] -translate-y-1/2 border-y-24 border-l-40 border-transparent border-l-white" />
      </Link>
    );
  return null;
}

function Face({ hidden, className, children }: { hidden: boolean; className: string; children: ReactNode }) {
  return (
    <Card
      inert={hidden}
      className={cn(
        "col-start-1 row-start-1 min-w-0 gap-0 rounded-[19px] border-9 border-(color:--c) px-4 pt-3 pb-2 text-[18px] shadow-[0_1px_2px_#1f2c3a30,0_12px_22px_-14px_#1f2c3a66] ring-0 transition-transform duration-500 ease-[cubic-bezier(.3,.7,.2,1)] backface-hidden",
        className,
      )}
    >
      {children}
    </Card>
  );
}

export function TacticCard({ entry, found, className }: { entry: Entry; found?: boolean; className?: string }) {
  const { flipped, flip } = useFlips();
  const turned = flipped.includes(entry.id);
  const cat = catById[entry.cat];
  const long = entry.quote.length > LONG;
  const context = CONTEXT[entry.id];
  const turn = () => flip(entry.id);
  const onClick = (ev: MouseEvent) => {
    if (!(ev.target as Element).closest("a,button") && !String(getSelection())) turn();
  };
  const title = <button className="text-left text-balance" aria-pressed={turned} onClick={turn}>{entry.title}</button>;
  const ring = found && "outline-4 outline-offset-3 outline-foreground";

  return (
    <article id={entry.id} data-flipped={turned} data-found={found || undefined} style={{ "--c": cat.color } as CSSProperties} onClick={onClick} className={cn("grid min-h-[600px] cursor-pointer perspective-[1600px]", className)}>
      <Face hidden={turned} className={cn(turned && "-rotate-y-180", ring)}>
        <header className="flex items-center gap-1.5 font-bold italic"><CatIcon id={cat.id} />{cat.name}</header>
        <Scene id={entry.id} color={cat.color} className="mt-[26px]" />
        <h3 className="mt-3.5 text-[33px] leading-[1.02] tracking-[-.01em]">{title}</h3>
        <div className="mt-2.5">
          {long ? (
            <blockquote cite={sourceUrl(entry)}>
              <p className="whitespace-pre-line">
                {excerpt(entry.quote)}…{" "}
                <Button variant="link" onClick={turn} className="inline h-auto border-0 p-0 text-[18px] font-bold underline underline-offset-2">Read the full tweet</Button>
              </p>
            </blockquote>
          ) : <Quote entry={entry} />}
        </div>
        <Source entry={entry} />
      </Face>
      <Face hidden={!turned} className={cn("h-0 min-h-full", turned ? "rotate-y-0" : "rotate-y-180", ring)}>
        <h3 className="text-[25px] leading-[1.02] font-bold tracking-[-.01em]">{title}</h3>
        <div tabIndex={0} role="region" aria-label={`Back of ${entry.title}`} className="mt-2 min-h-0 overflow-y-auto [scrollbar-width:thin]">
          {long ? <Quote entry={entry} /> : null}
          {context ? <p className="mt-3">@{context.by}: {context.text}</p> : null}
          <Picture id={entry.id} />
          <h4 className="mt-4 font-bold italic first:mt-1">Use it with</h4>
          <div className="mt-1.5 grid grid-cols-2 gap-3">{entry.see.map((id) => <CardLink key={id} id={id} />)}</div>
        </div>
        <Source entry={entry} />
      </Face>
    </article>
  );
}

export const cardGrid = "mt-[22px] grid grid-cols-[repeat(auto-fill,minmax(292px,1fr))] gap-x-[22px] gap-y-[26px] max-[480px]:grid-cols-1";
