import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";

const { chromium } = createRequire(path.join(os.homedir(), ".cache/fastabs/tools/node_modules/_"))("playwright");
const urls = { tactics: process.env.TACTICS };
const out = process.env.SHOTS || "shots";
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ["--disable-gpu", "--no-sandbox"] });
const fails = [];
await Promise.all([["tactics", 1431, 914], ["tactics", 390, 844]].map(async ([name, w, h]) => {
  const tag = `${name}-${w}`;
  const page = await browser.newPage({ viewport: { width: w, height: h }, reducedMotion: "reduce" });
  const ok = (cond, msg) => { if (!cond) fails.push(`${tag}: ${msg}`); };
  page.on("pageerror", (e) => fails.push(`${tag}: ${e.message}`));
  page.on("response", (r) => { if (r.status() >= 400 && !r.url().includes("favicon")) fails.push(`${tag}: ${r.status()} ${r.url()}`); });
  try {
    await page.goto(urls[name], { waitUntil: "load" });
    await page.waitForSelector("h1");
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `${out}/${tag}-top.png` });
    const wide = await page.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, clipped: [...document.querySelectorAll(".face")].filter((f) => f.scrollHeight > f.clientHeight + 2 || f.scrollWidth > f.clientWidth + 2).map((f) => f.parentElement.id) }));
    ok(wide.over <= 0, `horizontal overflow ${wide.over}`);
    ok(!wide.clipped.length, `clipped cards ${wide.clipped}`);
    {
      const base = urls.tactics;
      ok((await page.locator(".card").count()) === 54, "card count");
      ok((await page.locator('.front .source[href^="https://x.com/nikitabier/status/"]').count()) === 54, "sources on cards");
      const words = await page.evaluate(() => document.body.textContent);
      for (const gone of ["Try this", "Turn over", "Turn back", "Replying to", "He replied"]) ok(!words.includes(gone), `still says ${gone}`);
      await page.evaluate(() => document.querySelector(".all").scrollIntoView());
      await page.screenshot({ path: `${out}/${tag}-all.png` });
      const art = await page.evaluate(async () => (await Promise.all([...new Set([...document.querySelectorAll("image")].map((n) => n.getAttribute("href")))].map((u) => new Promise((r) => { const m = new Image(); m.onload = () => r(m.naturalWidth ? "" : u); m.onerror = () => r(u); m.src = u; })))).filter(Boolean));
      ok(!art.length, `missing art ${art}`);
      const film = await page.evaluate(async () => { const v = document.querySelector("video"); if (v.readyState < 1) await new Promise((r) => { v.onloadedmetadata = r; v.onerror = r; setTimeout(r, 8000); }); return { d: v.duration, e: v.error?.message }; });
      ok(film.d > 230 || /DEMUXER|supported/i.test(film.e || ""), `video ${JSON.stringify(film)}`);
      console.log(tag, "video", JSON.stringify(film));
      if (film.d > 230) {
        await page.locator(".clip").nth(1).click();
        await page.waitForFunction(() => document.querySelector("video").currentTime > 100, null, { timeout: 25000 }).catch(() => {});
        const at = await page.evaluate(() => document.querySelector("video").currentTime);
        ok(at >= 126 && at < 135, `clip at ${at}`);
      }
      if (film.d > 230) {
        await page.locator('.rail a[href="#/tactics/idea"]').click();
        await page.waitForSelector(".system", { state: "detached" });
        await page.locator(".rail-home").click();
        await page.locator(".clip").nth(2).click();
        await page.waitForFunction(() => document.querySelector("video").currentTime > 180, null, { timeout: 15000 }).catch(() => {});
        const again = await page.evaluate(() => document.querySelector("video").currentTime);
        ok(again >= 181 && again < 192, `clip after return at ${again}`);
      }
      await page.locator('.rail a[href="#/recipe/launch"]').click();
      await page.waitForSelector(".dealt");
      ok((await page.locator(".card").count()) === 5, "recipe cards");
      ok((await page.locator(".dealt .num").allInnerTexts()).join("") === "12345", "recipe numbers");
      ok(!(await page.locator(".say").count()), "recipe questions are gone");
      await page.waitForTimeout(300);
      await page.screenshot({ path: `${out}/${tag}-recipe.png` });
      await page.locator("#criteria .front .turn").click();
      await page.waitForTimeout(200);
      ok(await page.locator("#criteria").evaluate((e) => e.classList.contains("is-flipped")), "flip");
      await page.locator("#criteria .back .card-link").first().click();
      await page.waitForSelector(".is-found");
      ok((await page.locator(".card").count()) === 8, "card link opens its category");
      await page.goBack();
      await page.waitForSelector(".dealt");
      await page.locator('.rail a[href="#/tactics/network"]').click();
      await page.waitForSelector("#abuse");
      await page.locator("#abuse .more").click();
      await page.waitForTimeout(200);
      await page.screenshot({ path: `${out}/${tag}-network.png` });
      await page.goto(`${base}#/tactics/test`);
      await page.waitForSelector("#derisk");
      await page.locator("#derisk .front .turn").click();
      await page.waitForTimeout(500);
      await page.locator("#derisk").scrollIntoViewIfNeeded();
      await page.screenshot({ path: `${out}/${tag}-test.png` });
      await page.locator("#counter .front .turn").focus();
      await page.keyboard.press("Enter");
      ok(await page.locator("#counter").evaluate((e) => e.classList.contains("is-flipped")), "keyboard flip");
      const pics = [["counter", "test"], ["derisk", "test"], ["characters", "growth"], ["trash", "nerve"], ["virality", "growth"], ["pixel", "product"]];
      for (const [id, cat] of pics) {
        await page.goto(`${base}#/tactics/${cat}`);
        await page.waitForSelector(`#${id}`);
        if (!(await page.locator(`#${id}`).evaluate((e) => e.classList.contains("is-flipped")))) await page.locator(`#${id} .front .turn`).click();
        await page.locator(`#${id}`).scrollIntoViewIfNeeded();
        await page.waitForTimeout(250);
        const bad = await page.locator(`#${id} .back img`).evaluateAll(async (all) => { await Promise.all(all.map((m) => { m.loading = "eager"; return m.decode().catch(() => {}); })); return all.filter((m) => !m.naturalWidth).length; });
        ok(!bad, `picture on ${id}`);
        await page.locator(`#${id}`).screenshot({ path: `${out}/${tag}-back-${id}.png` });
      }
      const after = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      ok(after <= 0, `overflow after ${after}`);
      if (w > 800) { await page.goto(`${base}#/`); await page.waitForSelector(".system"); await page.screenshot({ path: `${out}/${tag}-full.png`, fullPage: true }); }
    }
  } catch (e) { fails.push(`${tag}: ${e.message.slice(0, 400)}`); }
  await page.close();
}));
await browser.close();
console.log(fails.length ? fails.join("\n") : "pages ok");
process.exit(fails.length ? 1 : 0);
