import { ENTRIES, byId } from "../runtime/src/entries.js";
import { CONTEXT } from "../tactics/src/context.js";
import { LOOKS } from "../tactics/src/looks.js";
import { RECIPES } from "../tactics/src/recipes.js";

const bare = (s) => s.replace(/^(@\w+\s+)+/, "").trim();
const plain = (s) => s.toLowerCase().replace(/[“”"]/g, "").replace(/’/g, "'").replace(/\s+/g, " ");
const problems = [];
const todo = [...ENTRIES];
const json = async (url) => {
  for (let i = 0; i < 4; i++) {
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (res.status === 403) { console.log(`${new URL(url).host} blocks this machine now. Try again later.`); process.exit(2); }
    const text = await res.text();
    if (text.startsWith("{")) return JSON.parse(text);
    await new Promise((r) => setTimeout(r, 1500 * (i + 1)));
  }
  return {};
};
const get = async (id) => (await json(`https://api.fxtwitter.com/nikitabier/status/${id}`)).tweet;
await Promise.all(Array.from({ length: 6 }, async () => {
  while (todo.length) {
    const e = todo.shift();
    const t = await get(e.src);
    if (!t) problems.push(`${e.id}: tweet not found`);
    else if (t.author.screen_name !== "nikitabier") problems.push(`${e.id}: by ${t.author.screen_name}`);
    else if (e.id === "guilt" ? !e.quote.startsWith(bare(t.text)) : !(bare(t.text) === e.quote || (t.text.length > 250 && e.quote.length > 280 && e.quote.startsWith(bare(t.text))))) problems.push(`${e.id}: text differs`);
  }
}));
for (const e of ENTRIES) {
  for (const s of e.see) if (!byId[s] || s === e.id) problems.push(`${e.id}: bad link ${s}`);
  if (!plain(e.quote).includes(plain(e.title))) problems.push(`${e.id}: title is not in the tweet`);
  if (!LOOKS[e.id]) problems.push(`${e.id}: no drawing`);
}
await Promise.all(Object.entries(CONTEXT).map(async ([id, c]) => {
  if (!byId[id]) problems.push(`context ${id}: no card`);
  const html = (await json(`https://publish.x.com/oembed?url=https://x.com/${c.by}/status/${c.id}`)).html;
  const text = html?.replace(/<[^>]+>/g, "").replace(/&#39;/g, "'").replace(/&quot;/g, "");
  if (text?.includes("…") && !plain(text).includes(plain(c.text))) { console.log(`context ${id}: X shows only the start, check by hand`); return; }
  if (!text || !plain(text).includes(plain(c.text))) problems.push(`context ${id}: text differs`);
}));
for (const r of RECIPES) for (const id of r.steps) if (!byId[id]) problems.push(`${r.id}: bad step ${id}`);
const used = Object.values(LOOKS).map((l) => l.split(" ")[0]).filter((l) => !["pig", "group"].includes(l));
if (new Set(used).size !== used.length) problems.push("a drawing is used twice");
console.log(ENTRIES.length, problems.length ? problems.join("\n") : "quotes ok");
process.exit(problems.length ? 1 : 0);
