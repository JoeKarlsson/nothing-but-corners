import { test, expect } from "@playwright/test";
import { openPage } from "./helpers.js";
import { FLASH_MIN_GAP_MS } from "../../motion.js";

// WCAG 2.3.1 (Joe, 2026-12-08: "Yeah, you can fix both those issues"): every full-screen
// flash starts at least a third of a second after the one before, so never more than three
// a second. The page logs each one in ?test mode.
async function expectFlashesSpaced(page) {
  const log = await page.evaluate(() => window.nothingButCorners.flashLog);
  expect(log.length).toBeGreaterThan(0);
  const gaps = log.slice(1).map((at, i) => at - log[i]);
  expect(Math.min(...gaps)).toBeGreaterThanOrEqual(FLASH_MIN_GAP_MS - 1); // a frame of rounding
}

async function runUntil(page, done, maxMs = 60_000) {
  for (let elapsed = 0; elapsed < maxMs; elapsed += 250) {
    await page.clock.runFor(250);
    if (await page.evaluate(done)) return;
  }
  const mode = await page.evaluate(() => window.nothingButCorners.mode);
  throw new Error(`Condition not met within ${maxMs}ms of fake time (mode: ${mode})`);
}

test("a screen full of logos hitting corners flashes at most three times a second", async ({ page }) => {
  await openPage(page);
  for (let i = 0; i < 40; i++) await page.mouse.click(60 + (i % 10) * 120, 80 + Math.floor(i / 10) * 140);
  await page.clock.runFor(15_000);
  await expectFlashesSpaced(page);
});

test("the jackpot flashes at most three times a second", async ({ page }) => {
  await openPage(page);
  await page.evaluate(() => window.nothingButCorners.startJackpot());
  await runUntil(page, () => !window.nothingButCorners.jackpotActive);
  await page.clock.runFor(2000);
  await expectFlashesSpaced(page);
});

test("the overload, from jam to shatter, flashes at most three times a second", async ({ page }) => {
  await openPage(page);
  for (let i = 0; i < 50; i++) await page.mouse.click(60 + (i % 10) * 120, 80 + Math.floor(i / 10) * 120);
  await runUntil(page, () => window.nothingButCorners.mode === "landing");
  // The last impact frames and the shatter; the shrink back to play after them waits on a
  // Web Animation, which the fake clock doesn't run.
  await page.clock.runFor(3000);
  await expectFlashesSpaced(page);
});
