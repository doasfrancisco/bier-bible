import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { Outlet, useLocation, useNavigationType } from "react-router";
import { SideNav } from "@/components/side-nav";
import type { Flips } from "@/lib/flips";

export function Layout() {
  const { pathname } = useLocation();
  const navigation = useNavigationType();
  const main = useRef<HTMLElement>(null);
  const first = useRef(true);
  const [flipped, setFlipped] = useState<string[]>([]);
  const flip = useCallback((id: string) => setFlipped((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id])), []);

  useLayoutEffect(() => {
    const opening = first.current;
    first.current = false;
    if (navigation === "POP" && !opening) return;
    const card = pathname.match(/^\/tactic\/(\w+)/)?.[1];
    if (card) document.getElementById(card)?.scrollIntoView({ block: "center" });
    else if (opening) return;
    else if (pathname !== "/" && matchMedia("(max-width: 900px)").matches) main.current?.scrollIntoView();
    else scrollTo(0, 0);
  }, [pathname, navigation]);

  return (
    <div className="mx-auto grid max-w-[1560px] grid-cols-[272px_minmax(0,1fr)] max-[900px]:grid-cols-1">
      <SideNav />
      <main ref={main} className="min-w-0 pt-9 pr-8 pb-16 pl-7 max-[900px]:px-4 max-[900px]:pt-[26px] max-[900px]:pb-12">
        <Outlet context={{ flipped, flip } satisfies Flips} />
        <footer className="mt-14 max-w-[680px] text-[17px] text-muted-foreground">
          Unofficial. The tweets are his, word for word, and each title is taken from its tweet. The questions and recipes are not his. The Nikita drawings are from{" "}
          <a className="underline" href="https://opensea.io/collection/nikitas-shitposting-club" target="_blank" rel="noopener">Nikita’s Shitposting Club</a>. The format takes its idea from Storyteller Tactics by Pip Decks.
        </footer>
      </main>
    </div>
  );
}
