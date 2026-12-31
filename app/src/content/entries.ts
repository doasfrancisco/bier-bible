import { TWEETS } from "./tweets";

export type Category = { id: string; name: string; color: string; ask: string };
export type Entry = { id: string; cat: string; src: string; title: string; quote: string; date: string; see: string[] };

export const CATEGORIES: Category[] = [
  { id: "idea", name: "Idea", color: "#d8404a", ask: "Do you know the idea can live?" },
  { id: "audience", name: "Audience", color: "#ee7f45", ask: "Do you know exactly who it is for?" },
  { id: "test", name: "Test", color: "#e9b43a", ask: "Do you have a test you can trust?" },
  { id: "product", name: "Product", color: "#7fb94f", ask: "Do people feel it in the first minute?" },
  { id: "growth", name: "Growth", color: "#6f9fd2", ask: "Does each user bring the next one?" },
  { id: "network", name: "Network", color: "#e58ab4", ask: "Can you govern what you grew?" },
  { id: "nerve", name: "Nerve", color: "#8c5aa8", ask: "Can you keep going?" },
];

const rows: [string, string, string, string, string[]][] = [
  ["dead", "idea", "1481118408766754818", "Dead On Arrival", ["filter", "meetup"]],
  ["needs", "idea", "1481118417973243907", "Solve core human needs", ["dead", "moment"]],
  ["moment", "idea", "1481118420762431491", "A specific life inflection point", ["needs", "relevant"]],
  ["filter", "idea", "1481118414160613376", "Whether you have a distribution channel", ["dead", "loops"]],
  ["meetup", "idea", "1481118418883399686", "“Meetup with friends”", ["dead", "needs"]],
  ["partner", "idea", "1481118427129344009", "If your product requires a “partnership”", ["filter", "incumbent"]],
  ["incumbent", "idea", "1481118423513849856", "Don’t worry about Facebook", ["filter", "loops"]],
  ["content", "idea", "945003725856284672", "Make a user melt inside", ["needs", "casino"]],
  ["offend", "idea", "1481118425464258561", "One version away from something special", ["content", "velocity"]],
  ["reinvent", "idea", "1900034795775955120", "What you’re going to reinvent", ["derisk", "pixel"]],
  ["narrow", "audience", "1481118409785970692", "Small wedges in the market", ["relevant", "obsessed"]],
  ["relevant", "audience", "1481118419709612037", "Obnoxiously relevant", ["narrow", "maxxing"]],
  ["obsessed", "audience", "1481118421689331712", "Obsessive behavior", ["narrow", "criteria"]],
  ["criteria", "audience", "1661411760446767107", "These three criteria", ["obsessed", "older"]],
  ["older", "audience", "1481118422603747328", "Our habits become immutable", ["criteria", "obsessed"]],
  ["clones", "audience", "976676175626956801", "We’re all homogeneous clones", ["taxonomy", "criteria"]],
  ["instinct", "audience", "1481118428073054211", "Know your user better than anyone else", ["timeline", "advice"]],
  ["timeline", "audience", "1976512694485463043", "2-5 users per day", ["instinct", "pixel"]],
  ["process", "test", "1481118407823032322", "A reproducible testing process", ["velocity", "community"]],
  ["derisk", "test", "1661733445163417601", "Only changing the interaction model", ["process", "reinvent"]],
  ["community", "test", "1481118412122165248", "Works in one community", ["nationwide", "inconclusive"]],
  ["nationwide", "test", "1481118410658377728", "If you need to launch nationwide", ["community", "public"]],
  ["inconclusive", "test", "1481118413225226242", "Inconclusive tests", ["process", "proscons"]],
  ["external", "test", "1481118426294747138", "A rude awakening", ["velocity", "guilt"]],
  ["velocity", "test", "1990479124536905866", "Velocity of shipping", ["process", "lastfeature"]],
  ["counter", "test", "1970508593515634698", "Test & validate your ideas", ["process", "advice"]],
  ["retention", "test", "1715921051794731078", "A function of density", ["community", "compound"]],
  ["guilt", "test", "945195698391203841", "Pitch-guilt kills seed startups", ["public", "proscons"]],
  ["public", "test", "2016195737705709873", "Building in front of people", ["guilt", "nationwide"]],
  ["signup", "product", "1481118415154675715", "Excessively long sign up flows", ["taxonomy", "maxxing"]],
  ["taxonomy", "product", "2013412235352084862", "Get 2 levels deep", ["signup", "clones"]],
  ["distracted", "product", "1481118417058861057", "From the toilet or while distracted", ["exposure", "signup"]],
  ["maxxing", "product", "1736433625938198968", "Casino maxxing", ["casino", "relevant"]],
  ["casino", "product", "1736431525569106171", "Full casino mode", ["maxxing", "content"]],
  ["pixel", "product", "2124036566511472763", "Near photographic memory", ["timeline", "fivelines"]],
  ["lastfeature", "product", "1983567733548589421", "Only as good as your last feature", ["velocity", "pixel"]],
  ["marketing", "growth", "1394722458272374787", "Product is marketing and marketing is product", ["maxxing", "virality"]],
  ["loops", "growth", "1481118424503775233", "Positive feedback loops", ["virality", "exposure"]],
  ["virality", "growth", "1996986600857927857", "Reproducible product-led growth", ["loops", "compound"]],
  ["exposure", "growth", "1481118416001851394", "Recurring organic exposure", ["loops", "medium"]],
  ["compound", "growth", "1758149433902993593", "Compounding benefits", ["loops", "retention"]],
  ["medium", "growth", "1963227174070366292", "Medium form", ["characters", "exposure"]],
  ["characters", "growth", "1956872180010263013", "It’s more about the characters", ["taxonomy", "medium"]],
  ["overcorrect", "network", "2012928978940834118", "Overcorrect for a short period of time", ["fed", "older"]],
  ["fed", "network", "2024530903691907445", "The Federal Reserve, basically", ["overcorrect", "fivelines"]],
  ["abuse", "network", "2116246313914479047", "A perpetual cat-and-mouse game", ["fed", "signup"]],
  ["fivelines", "network", "1804546199330210134", "5 lines that you repeat", ["redirect", "pixel"]],
  ["redirect", "network", "1804549047040249885", "The more important question", ["fivelines", "crazy"]],
  ["ceo", "nerve", "1708566157102317720", "Customer support, cooking", ["trash", "joy"]],
  ["trash", "nerve", "1000070623425687552", "Finding the soldiers", ["ceo", "guilt"]],
  ["proscons", "nerve", "1839543958717841648", "The answer is no", ["inconclusive", "guilt"]],
  ["crazy", "nerve", "1967852534686773644", "A single crazy person", ["timeline", "joy"]],
  ["joy", "nerve", "2012692685795238275", "A job is not about joy", ["ceo", "crazy"]],
  ["advice", "nerve", "1481118429096464384", "Take their advice with caution", ["instinct", "process"]],
];

export const ENTRIES: Entry[] = rows.map(([id, cat, src, title, see]) => {
  const t = TWEETS[src];
  return { id, cat, src, title, quote: t.text, date: t.date, see };
});

export const byId = Object.fromEntries(ENTRIES.map((e) => [e.id, e]));
export const catById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
export const sourceUrl = (e: Entry) => `https://x.com/nikitabier/status/${e.src}`;
export const dateOf = (e: Entry) => new Date(`${e.date}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
