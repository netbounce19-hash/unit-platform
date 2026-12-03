import assert from "node:assert/strict";
const { chromium } = await import(
  process.env.UNIT_PLAYWRIGHT_MODULE || "playwright"
);
const origin = process.env.UNIT_LANDING_URL || "http://localhost:3026";
const browser = await chromium.launch({
  executablePath:
    process.env.UNIT_CHROME_PATH ||
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
});
try {
  const context = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const touch = await context.newCDPSession(page);
  const gesture = (type, x, y) =>
    touch.send("Input.dispatchTouchEvent", {
      type,
      touchPoints:
        type === "touchEnd" || type === "touchCancel" ? [] : [{ x, y }],
    });
  for (const width of [320, 375, 390, 430]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(origin);
    await page.waitForFunction(
      () =>
        document.querySelectorAll('[data-slot="interactive-grid"] rect')
          .length > 0,
    );
    assert.equal(
      await page.evaluate(() => matchMedia("(pointer: fine)").matches),
      false,
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    const surface = await page
      .locator('section[aria-labelledby="unit-title"]')
      .boundingBox();
    const x = surface.x + surface.width * 0.35;
    const y = surface.y + 270;
    await gesture("touchStart", x, y);
    await page.waitForFunction(() =>
      document.querySelector(
        '[data-slot="interactive-grid"] rect[data-active="true"]',
      ),
    );
    const firstX = await page
      .locator('rect[data-active="true"]')
      .getAttribute("x");
    await gesture("touchMove", x + 84, y);
    await page.waitForFunction((previous) => {
      const active = document.querySelector(
        '[data-slot="interactive-grid"] rect[data-active="true"]',
      );
      return active && active.getAttribute("x") !== previous;
    }, firstX);
    await gesture("touchEnd");
    await page.waitForFunction(
      () =>
        !document.querySelector(
          '[data-slot="interactive-grid"] rect[data-active="true"]',
        ),
    );
    await page.waitForFunction(() =>
      [
        ...document.querySelectorAll('[data-slot="interactive-grid"] rect'),
      ].every((rect) => Number(getComputedStyle(rect).fillOpacity) === 0),
    );
    // A quick tap also paints, rather than disappearing before the next animation frame.
    await page.touchscreen.tap(x, y);
    await page.waitForFunction(() =>
      document.querySelector(
        '[data-slot="interactive-grid"] rect[data-active="true"]',
      ),
    );
    await page.waitForFunction(
      () =>
        !document.querySelector(
          '[data-slot="interactive-grid"] rect[data-active="true"]',
        ),
    );
  }
  await page.evaluate(() => scrollTo(0, 0));
  await gesture("touchStart", 160, 320);
  for (const y of [285, 250, 215, 180, 145]) {
    await gesture("touchMove", 160, y);
    await page.waitForTimeout(30);
  }
  await gesture("touchEnd");
  await page.waitForFunction(() => scrollY > 50);
  assert.ok(
    await page.evaluate(() => scrollY > 50),
    "native touch scrolling remains enabled",
  );
  await page.evaluate(() => scrollTo(0, 0));
  await page.getByRole("link", { name: "Войти", exact: true }).tap();
  assert.equal(
    new URL(page.url()).hash,
    "#login",
    "grid does not intercept links",
  );
  await page.getByLabel("Почта", { exact: true }).tap();
  assert.equal(
    await page
      .getByLabel("Почта", { exact: true })
      .evaluate((element) => document.activeElement === element),
    true,
  );
  await page
    .getByLabel("Почта", { exact: true })
    .fill("touch-test@unit.invalid");
  assert.equal(
    await page.getByLabel("Почта", { exact: true }).inputValue(),
    "touch-test@unit.invalid",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForFunction(
    () =>
      document.querySelectorAll('[data-slot="interactive-grid"] rect')
        .length === 0,
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.waitForFunction(
    () =>
      document.querySelectorAll('[data-slot="interactive-grid"] rect').length >
      0,
  );
  assert.deepEqual(errors, []);
  console.log(
    "PASS mobile grid at four phone widths: finger drag, quick tap, fade-out, native scroll, links, input focus and reduced motion (Chromium touch emulation)",
  );
  await context.close();
} finally {
  await browser.close();
}
