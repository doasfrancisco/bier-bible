import { useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router";
import { CatIcon } from "@/components/cat-icon";
import { Lead, PageTitle } from "@/components/heading";
import { TacticCard, cardGrid } from "@/components/tactic-card";
import { Button, buttonVariants } from "@/components/ui/button";
import { CATEGORIES, ENTRIES } from "@/content/entries";
import { CLIPS } from "@/content/recipes";
import { useTitle } from "@/lib/title";
import { cn } from "@/lib/utils";

const TWEET = "https://x.com/nikitabier/status/1970508593515634698";
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function Home() {
  useTitle();
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState("");

  const start = (id: string) => {
    const v = video.current!;
    v.currentTime = CLIPS[id].at;
    v.play().catch(() => setPlaying(""));
  };
  const play = (id: string) => {
    const v = video.current!;
    setPlaying(id);
    v.scrollIntoView({ block: "nearest" });
    if (v.readyState > 0) start(id);
    else v.load();
  };
  const onTime = () => {
    if (!playing) return;
    const v = video.current!;
    const { at, end } = CLIPS[playing];
    if (v.currentTime >= at - 1 && v.currentTime < end) return;
    if (v.currentTime >= end && v.currentTime < end + 1) v.pause();
    setPlaying("");
  };

  return (
    <>
      <section className="mb-14">
        <PageTitle>App Building System</PageTitle>
        <Lead>Answer from the top. At your first “not yet”, stop and take those cards.</Lead>
        <div className="mt-[22px] grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-start gap-6 max-[1180px]:grid-cols-1">
          <figure className="sticky top-5 max-[1180px]:static max-[1180px]:max-w-[460px] max-[900px]:max-w-none">
            <video ref={video} src="/video.mp4" poster="/pictures/poster.jpg" onLoadedMetadata={() => playing && start(playing)} onTimeUpdate={onTime} controls playsInline preload="metadata" aria-label="Nikita Bier on how to test and validate ideas" className="aspect-square w-full rounded-[14px] bg-black" />
            <figcaption className="mt-[9px] text-[17px] leading-[1.35]">
              Nikita on testing ideas, 4 min.{" "}
              <a href={TWEET} target="_blank" rel="noopener" className="font-bold underline decoration-[1.5px] underline-offset-3 hover:decoration-[2.5px]">@nikitabier, Sep 23, 2025</a>
            </figcaption>
          </figure>
          <ol className="rounded-[19px] border-9 border-primary bg-card px-[18px] py-1 max-[480px]:px-3 max-[480px]:py-0.5">
            {CATEGORIES.map((c) => (
              <li key={c.id} style={{ "--c": c.color } as CSSProperties} className="grid min-h-[66px] grid-cols-[minmax(0,1fr)_150px] items-center gap-3.5 py-[9px] not-first:border-t-[1.5px] max-[480px]:grid-cols-[minmax(0,1fr)_116px] max-[480px]:gap-2.5">
                <div>
                  <p className="text-[20px] leading-[1.2] max-[480px]:text-[19px]">{c.ask}</p>
                  {CLIPS[c.id] ? (
                    <Button variant="link" data-slot="clip" aria-pressed={playing === c.id} onClick={() => play(c.id)} className="h-auto min-h-8 justify-start gap-2 border-0 p-0 text-left text-[17px] leading-[1.38] font-normal whitespace-normal text-muted-foreground underline-offset-3 hover:text-foreground aria-pressed:text-foreground aria-pressed:underline">
                      <span aria-hidden="true" className="flex-none border-y-6 border-l-10 border-transparent border-l-destructive" />
                      {clock(CLIPS[c.id].at)} {CLIPS[c.id].label}
                    </Button>
                  ) : null}
                </div>
                <Link to={`/tactics/${c.id}`} className={cn(buttonVariants({ variant: "outline" }), "flex h-auto min-h-[50px] flex-col items-start gap-0 rounded-[9px] border-[2.5px] border-(color:--c) bg-card px-3 py-[5px] text-[18px] leading-[1.15] max-[480px]:px-[9px]")}>
                  <span className="text-[16px] font-normal text-muted-foreground">Not yet</span>
                  <strong className="flex items-center gap-1.5 font-bold italic"><CatIcon id={c.id} />{c.name}</strong>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section>
        <h2 className="text-[34px] leading-[1.1] font-bold tracking-[-.015em]">All {ENTRIES.length} tactics</h2>
        <div className={cardGrid}>{ENTRIES.map((e) => <TacticCard key={e.id} entry={e} />)}</div>
      </section>
    </>
  );
}
