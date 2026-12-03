// Run against a local production build. Uses installed Playwright or an external temporary installation.
// UNIT_PLAYWRIGHT_MODULE=/absolute/path/to/playwright/index.mjs node tests/landing/browser.mjs
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
const { chromium } = await import(
  process.env.UNIT_PLAYWRIGHT_MODULE || "playwright"
);
const origin = process.env.UNIT_LANDING_URL || "http://localhost:3027";
const output =
  process.env.UNIT_LANDING_OUTPUT || "/private/tmp/unit-landing-artifacts";
await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  executablePath:
    process.env.UNIT_CHROME_PATH ||
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
});
const page = await browser.newPage();
const external = [];
const errors = [];
page.on("request", (request) => {
  if (!request.url().startsWith(origin))
    external.push(new URL(request.url()).origin);
});
page.on("pageerror", (error) => errors.push(error.message));
try {
  await page.goto(origin);
  await page.locator("h1").waitFor();
  assert.equal(await page.locator("h1").count(), 1);
  assert.match(await page.locator("h1").innerText(), /Лейбл и артист/);
  assert.equal(await page.locator("main > section").count(), 8);
  assert.equal(
    new URL(await page.locator("link[rel=canonical]").getAttribute("href"))
      .href,
    (process.env.UNIT_CANONICAL_ORIGIN || origin) + "/",
  );
  assert.equal(
    await page.locator("meta[name=robots]").getAttribute("content"),
    "index, follow",
  );
  for (const width of [320, 375, 390, 430, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `overflow at ${width}`,
    );
  }
  const headingBox = await page.locator("h1").boundingBox();
  const loginBox = await page.locator("#login").boundingBox();
  assert.ok(
    loginBox.x >= headingBox.x + headingBox.width,
    "desktop login is right of the heading",
  );
  await page.screenshot({ path: `${output}/desktop.png`, fullPage: true });
  assert.equal(
    await page
      .getByRole("tab", { name: "Label Dashboard", exact: true })
      .getAttribute("aria-selected"),
    "true",
  );
  await page
    .getByRole("tab", { name: "Artist Dashboard", exact: true })
    .click();
  await page
    .getByRole("tabpanel")
    .filter({ visible: true })
    .getByRole("img", { name: /Демонстрационный мобильный кабинет артиста/ })
    .waitFor();
  await page
    .getByRole("tab", { name: "Artist Dashboard", exact: true })
    .press("ArrowLeft");
  assert.equal(
    await page
      .getByRole("tab", { name: "Label Dashboard", exact: true })
      .getAttribute("aria-selected"),
    "true",
  );
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const image = page
      .locator("main > section")
      .first()
      .getByRole("img")
      .first();
    await image.evaluate(async (element) => {
      await element.decode();
    });
    assert.ok(await image.evaluate((element) => element.naturalWidth > 0));
    assert.match(
      await image.evaluate((element) => element.currentSrc),
      /label-mobile/,
    );
  }
  assert.equal(
    await page
      .locator('[data-landing-event="hero_label_cta"]')
      .getAttribute("href"),
    "/signup?role=label",
  );
  await page.getByText("Для кого создан UNIT?", { exact: true }).click();
  assert.equal(await page.locator("details[open]").count(), 1);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByRole("button", { name: "Открыть меню", exact: true }).click();
  await page
    .getByRole("button", { name: "Закрыть меню", exact: true })
    .press("Escape");
  assert.equal(
    await page
      .getByRole("button", { name: "Открыть меню" })
      .getAttribute("aria-expanded"),
    "false",
  );
  await page.getByRole("button", { name: "Открыть меню", exact: true }).click();
  await page
    .getByRole("navigation", { name: "Мобильная навигация" })
    .getByRole("link", { name: "Для артистов", exact: true })
    .click();
  assert.equal(
    await page
      .getByRole("button", { name: "Открыть меню" })
      .getAttribute("aria-expanded"),
    "false",
  );
  await page.goto(origin);
  const mobileHeading = await page.locator("h1").boundingBox();
  const mobileLogin = await page.locator("#login").boundingBox();
  assert.ok(
    mobileLogin.y > mobileHeading.y + mobileHeading.height,
    "mobile login is below the heading",
  );
  await page.screenshot({ path: `${output}/mobile.png`, fullPage: true });
  for (const href of await page
    .locator('a[href^="#"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")))) {
    assert.equal(await page.locator(href).count(), 1, `missing anchor ${href}`);
  }
  assert.deepEqual(external, [], "marketing page initiated external requests");
  const resources = await page.evaluate(() =>
    performance.getEntriesByType("resource").map((r) => ({
      name: r.name.replace(location.origin, ""),
      bytes: r.transferSize,
      type: r.initiatorType,
    })),
  );
  await writeFile(
    `${output}/resources.json`,
    JSON.stringify(resources, null, 2),
  );
  console.log(
    "PASS eight sections, H1, canonical, robots, all anchors, seven widths, keyboard tabs, FAQ, mobile menu, no external requests",
  );
  await page
    .getByRole("link", { name: "Я артист", exact: true })
    .first()
    .click();
  await page
    .getByRole("textbox", { name: "Имя артиста", exact: true })
    .waitFor();
  await page.goto(origin + "/signup?role=label");
  await page
    .getByRole("textbox", { name: "Название лейбла", exact: true })
    .waitFor();
  assert.match(
    await page.locator("meta[name=robots]").getAttribute("content"),
    /noindex/,
  );
  await page.goto(origin + "/signup?role=admin");
  await page
    .getByRole("textbox", { name: "Имя артиста", exact: true })
    .waitFor();
  await page.goto(origin + "/login");
  await page
    .getByRole("button", { name: "Артист Кабинет артиста", exact: true })
    .click();
  await page.getByRole("button", { name: "Пароль", exact: true }).click();
  await page
    .getByText("Введите почту — пришлём на неё ссылку для сброса")
    .waitFor();
  assert.match(
    await page.locator("meta[name=robots]").getAttribute("content"),
    /noindex/,
  );
  await page.goto(origin + "/reset-password");
  assert.match(
    await page.locator("meta[name=robots]").getAttribute("content"),
    /noindex/,
  );
  assert.deepEqual(errors, []);
  console.log(
    "PASS role-aware signup, invalid role fallback, login, reset validation, auth noindex and no browser exceptions",
  );
} finally {
  await browser.close();
}
