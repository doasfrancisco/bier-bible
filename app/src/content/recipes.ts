export type Recipe = { id: string; title: string; look: string; lead: string; steps: string[] };
export type Clip = { at: number; end: number; label: string };

export const RECIPES: Recipe[] = [
  { id: "launch", title: "Launch a social app", look: "b21", lead: "You have an idea that needs friends in it. Find out quickly whether it can live.", steps: ["filter", "criteria", "relevant", "community", "loops"] },
  { id: "rescue", title: "Rescue a flat test", look: "a01", lead: "Nobody can say whether the test worked. Repair the test before the product.", steps: ["inconclusive", "retention", "taxonomy", "maxxing", "derisk"] },
  { id: "grow", title: "Grow with no ads", look: "b45", lead: "People like the app, but each new user costs you effort. Put the growth inside.", steps: ["marketing", "casino", "exposure", "virality", "compound"] },
  { id: "storm", title: "Survive the storm", look: "b50", lead: "Spam, press, or one loud post has taken over the week. Get back to work.", steps: ["crazy", "fivelines", "redirect", "abuse", "timeline"] },
];

export const CLIPS: Record<string, Clip> = {
  audience: { at: 33.9, end: 78, label: "Who is it for?" },
  test: { at: 126.3, end: 158.8, label: "Get a real signal" },
  product: { at: 181.7, end: 207.9, label: "Live in the pixels" },
  nerve: { at: 94.4, end: 123.6, label: "A crisis every three hours" },
};
