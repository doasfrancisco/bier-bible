import { useCallback, useEffect, useRef, useState } from "react";
import { CATEGORIES, ENTRIES, byId, catById } from "@/entries";
import { CatIcon, NikitaMark, Quote, Source, cx } from "@/ui";
import { CONTEXT } from "./context";
import { CLIPS, RECIPES } from "./recipes";
import { Scene } from "./Scene";

const LONG = 330;
const VIDEO = "https://x.com/nikitabier/status/1970508593515634698";
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const excerpt = (text) => text.slice(0, LONG - 60).replace(/\s+\S*$/, "");

function readView() {
  const [kind, id] = location.hash.replace(/^#\/?/, "").split("/");
  if (kind === "recipe" && RECIPES.some((r) => r.id === id)) return { kind, id };
  if (kind === "tactics" && (id === "all" || catById[id])) return { kind, id };
  if (kind === "tactic" && byId[id]) return { kind: "tactics", id: byId[id].cat, card: id };
  return { kind: "system", id: "" };
}

function CardLink({ id }) {
  const e = byId[id];
  return <a className="card-link" href={`#/tactic/${id}`}><Scene id={id} color={catById[e.cat].color} /><span>{e.title}</span></a>;
}

function Picture({ id }) {
  if (id === "derisk") return <img className="picture" src="img/derisk.webp" alt="Diagram from the tweet. The interaction model changes. Inbox and notifications, navigation, registration flow, invitation and sharing system, and friendfinder with social graph are reusable." loading="lazy" />;
  if (id === "counter") return <a className="picture film-link" href="#/" aria-label="Watch the video from this tweet"><img src="img/poster.jpg" alt="" loading="lazy" /><span className="tri" aria-hidden="true" /></a>;
  if (id === "characters") return <img className="picture photo" src="img/characters.webp" alt="Concrete wheel stops in a parking lot" loading="lazy" />;
  return null;
}

function Card({ entry, flipped, onFlip, found }) {
  const cat = catById[entry.cat];
  const long = entry.quote.length > LONG;
  const title = <h3><button className="turn" aria-pressed={flipped} onClick={() => onFlip(entry.id)}>{entry.title}</button></h3>;
  return (
    <article className={cx("card", flipped && "is-flipped", found && "is-found")} id={entry.id} style={{ "--c": cat.color }} onClick={(ev) => { if (!ev.target.closest("a,button") && !String(getSelection())) onFlip(entry.id); }}>
      <div className="face front" inert={flipped}>
        <header className="card-cat"><CatIcon id={entry.cat} />{cat.name}</header>
        <Scene id={entry.id} color={cat.color} />
        {title}
        <div className="tweet">
          {long ? <blockquote className="quote"><p>{excerpt(entry.quote)}… <button className="more" onClick={() => onFlip(entry.id)}>Read the full tweet</button></p></blockquote> : <Quote entry={entry} />}
        </div>
        <footer><Source entry={entry} /></footer>
      </div>
      <div className="face back" inert={!flipped}>
        {title}
        <div className="back-body" tabIndex={0} role="region" aria-label={`Back of ${entry.title}`}>
          {long ? <Quote entry={entry} /> : null}
          {CONTEXT[entry.id] ? <p className="about">@{CONTEXT[entry.id].by}: {CONTEXT[entry.id].text}</p> : null}
          <Picture id={entry.id} />
          <h4>Use it with</h4>
          <div className="with">{entry.see.map((id) => <CardLink key={id} id={id} />)}</div>
        </div>
        <footer><Source entry={entry} /></footer>
      </div>
    </article>
  );
}

function System({ video, play, playing, onReady }) {
  return (
    <section className="system" aria-labelledby="system-h">
      <h1 id="system-h">App Building System</h1>
      <p className="lead">Answer from the top. At your first “not yet”, stop and take those cards.</p>
      <div className="system-grid">
        <figure className="film">
          <video ref={video} src="video.mp4" onLoadedMetadata={onReady} poster="img/poster.jpg" controls playsInline preload="metadata" aria-label="Nikita Bier on how to test and validate ideas" />
          <figcaption>Nikita on testing ideas, 4 min. <a className="source" href={VIDEO} target="_blank" rel="noopener">@nikitabier, Sep 23, 2025</a></figcaption>
        </figure>
        <ol className="asks">
          {CATEGORIES.map((c) => (
            <li key={c.id} style={{ "--c": c.color }}>
              <div className="ask">
                <p>{c.ask}</p>
                {CLIPS[c.id] ? <button className={cx("clip", playing === c.id && "is-playing")} onClick={() => play(c.id)}><span className="tri" aria-hidden="true" />{clock(CLIPS[c.id].at)} {CLIPS[c.id].label}</button> : null}
              </div>
              <a className="notyet" href={`#/tactics/${c.id}`}><span>Not yet</span><strong><CatIcon id={c.id} />{c.name}</strong></a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default function Tactics() {
  const [view, setView] = useState(readView);
  const [flipped, setFlipped] = useState([]);
  const [playing, setPlaying] = useState("");
  const video = useRef(null);
  const main = useRef(null);
  const stop = useRef(null);
  const first = useRef(true);

  useEffect(() => {
    const onHash = () => setView(readView());
    addEventListener("hashchange", onHash);
    return () => removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    const recipe = RECIPES.find((r) => view.kind === "recipe" && r.id === view.id);
    document.title = `${recipe ? recipe.title : view.kind === "tactics" && view.id !== "all" ? `${catById[view.id].name} tactics` : "Bier Tactics"}${recipe || (view.kind === "tactics" && view.id !== "all") ? " | Bier Tactics" : ""}`;
    if (first.current && !view.card) { first.current = false; return; }
    first.current = false;
    if (view.card) document.getElementById(view.card).scrollIntoView({ block: "center" });
    else if (matchMedia("(max-width: 900px)").matches && view.kind !== "system") main.current.scrollIntoView();
    else scrollTo(0, 0);
  }, [view]);

  useEffect(() => () => clearInterval(stop.current), []);

  const flip = useCallback((id) => setFlipped((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id])), []);

  const whole = useRef(null);
  const blobUrl = useRef("");
  const loads = useRef(new WeakMap());
  useEffect(() => () => URL.revokeObjectURL(blobUrl.current), []);

  const canSeek = (v) => (v.src.startsWith("blob:") && v.readyState > 0) || (v.seekable.length > 0 && v.seekable.end(v.seekable.length - 1) > 1);
  const load = (v) => {
    if (loads.current.has(v)) return loads.current.get(v);
    whole.current ||= fetch("video.mp4").then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.blob();
    }).then((b) => { blobUrl.current = URL.createObjectURL(b); });
    const loading = whole.current.then(() => new Promise((done) => {
      const at = v.currentTime;
      const wasPlaying = !v.paused;
      v.addEventListener("loadedmetadata", () => { v.currentTime = at; if (wasPlaying) v.play().catch(() => {}); done(); }, { once: true });
      v.src = blobUrl.current;
    })).catch(() => { whole.current = null; loads.current.delete(v); });
    loads.current.set(v, loading);
    return loading;
  };
  const ready = (ev) => { if (!canSeek(ev.currentTarget)) load(ev.currentTarget); };

  const play = async (id) => {
    const v = video.current;
    const { at, end } = CLIPS[id];
    setPlaying(id);
    if (loads.current.has(v) || !canSeek(v)) await load(v);
    clearInterval(stop.current);
    v.currentTime = at;
    v.play().catch(() => setPlaying(""));
    v.scrollIntoView({ block: "nearest" });
    stop.current = setInterval(() => {
      if (v.currentTime >= end || v.currentTime < at - 1) {
        if (v.currentTime >= end && v.currentTime < end + 1) v.pause();
        clearInterval(stop.current);
        setPlaying("");
      }
    }, 200);
  };

  const recipe = view.kind === "recipe" ? RECIPES.find((r) => r.id === view.id) : null;
  const cat = view.kind === "tactics" ? catById[view.id] : null;
  const list = cat ? ENTRIES.filter((e) => e.cat === cat.id) : ENTRIES;
  const card = (e) => <Card key={e.id} entry={e} flipped={flipped.includes(e.id)} onFlip={flip} found={view.card === e.id} />;
  const here = (kind, id) => (view.kind === kind && view.id === id ? "page" : undefined);

  return (
    <div className="site">
      <nav className="rail" aria-label="Site">
        <a className="brand" href="#/"><NikitaMark /><span>Bier Tactics</span></a>
        <a className="rail-home" href="#/" aria-current={here("system", "")}>App Building System</a>
        <h2>Recipes</h2>
        <ul className="rail-recipes">
          {RECIPES.map((r) => (
            <li key={r.id}><a href={`#/recipe/${r.id}`} aria-current={here("recipe", r.id)}><img src={`img/${r.look}.webp`} alt="" width="46" height="46" />{r.title}</a></li>
          ))}
        </ul>
        <h2>Tactics</h2>
        <ul className="rail-tactics">
          <li><a href="#/tactics/all" aria-current={here("tactics", "all")}><span>All tactics</span><span className="count">{ENTRIES.length}</span></a></li>
          {CATEGORIES.map((c) => (
            <li key={c.id}><a href={`#/tactics/${c.id}`} aria-current={here("tactics", c.id)}><CatIcon id={c.id} /><span>{c.name}</span><span className="count">{ENTRIES.filter((e) => e.cat === c.id).length}</span></a></li>
          ))}
        </ul>
      </nav>

      <main ref={main}>
        {view.kind === "system" ? <System video={video} play={play} playing={playing} onReady={ready} /> : null}
        {recipe ? (
          <section aria-labelledby="recipe-h">
            <h1 id="recipe-h">{recipe.title}</h1>
            <p className="lead">{recipe.lead} Take these five in order.</p>
            <ol className="cards">
              {recipe.steps.map((id, i) => <li className="dealt" key={id}><p className="num">{i + 1}</p>{card(byId[id])}</li>)}
            </ol>
          </section>
        ) : (
          <section className="all" aria-labelledby="all-h">
            {view.kind === "system" ? <h2 id="all-h">All {ENTRIES.length} tactics</h2> : <h1 id="all-h">{cat ? cat.ask : `All ${ENTRIES.length} tactics`}</h1>}
            <div className="cards">{list.map(card)}</div>
          </section>
        )}
        <footer className="legal">Unofficial. The tweets are his, word for word, and each title is taken from its tweet. The questions and recipes are not his. The Nikita drawings are from <a href="https://opensea.io/collection/nikitas-shitposting-club" target="_blank" rel="noopener">Nikita’s Shitposting Club</a>. The format takes its idea from Storyteller Tactics by Pip Decks.</footer>
      </main>
    </div>
  );
}
