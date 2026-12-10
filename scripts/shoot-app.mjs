import puppeteer from "puppeteer-core";
import { fileURLToPath } from "node:url";
import path from "node:path";

const dir = path.dirname(fileURLToPath(import.meta.url));
const page = path.join(dir, "../app-mock/screens.html");
const out = path.join(dir, "../public/media");
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
const tab = await browser.newPage();
await tab.setViewport({ width: 1400, height: 950, deviceScaleFactor: 2 });
await tab.goto("file://" + page, { waitUntil: "load" });
await tab.evaluate(() => document.fonts.ready);
for (const id of ["trips", "map", "concierge"]) {
  const el = await tab.$("#" + id);
  await el.screenshot({ path: path.join(out, `app-${id}.png`) });
}
await browser.close();
console.log("ok");
