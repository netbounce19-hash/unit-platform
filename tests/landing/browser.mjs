// Run against a local production build. Uses installed Playwright or an external temporary installation.
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const { chromium } = await import(
  process.env.UNIT_PLAYWRIGHT_MODULE || "playwright"
);
const origin = process.env.UNIT_LANDING_URL || "http://localhost:3026";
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
  assert.equal(await page.locator("h1").count(), 1);
  assert.match(await page.locator("h1").innerText(), /UNIT Artist/);
  assert.equal(
    await page.locator("h1 > *").count(),
    0,
    "uniform heading typography",
  );
  const logoDot = page
    .getByRole("link", { name: "UNIT Artist — главная", exact: true })
    .locator("span");
  assert.equal(await logoDot.innerText(), ".");
  assert.equal(
    await logoDot.evaluate((element) => getComputedStyle(element).color),
    "rgb(226, 58, 52)",
  );
  assert.equal(
    await page
      .getByRole("button", { name: "Добавиться в лист ожидания", exact: true })
      .getAttribute("aria-expanded"),
    "true",
  );
  assert.equal(await page.getByLabel("Ваш Telegram").isVisible(), true);
  assert.equal(
    await page.locator("meta[name=robots]").getAttribute("content"),
    "index, follow",
  );
  assert.equal(
    new URL(await page.locator("link[rel=canonical]").getAttribute("href"))
      .origin,
    process.env.UNIT_CANONICAL_ORIGIN || origin,
  );
  assert.equal(await page.locator("main img").count(), 0, "no vinyl image");
  assert.equal(
    await page
      .getByRole("link", { name: "Запросить обратную связь", exact: true })
      .count(),
    0,
  );
  assert.equal(
    await page
      .getByRole("link", { name: "Создать аккаунт", exact: true })
      .count(),
    1,
    "only the signup link inside login remains",
  );
  assert.equal(
    await page
      .locator("main")
      .evaluate((element) => element.lastElementChild.tagName),
    "FOOTER",
  );
  for (const width of [320, 375, 390, 430, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const sizes = await page.locator("h1").evaluate((element) => ({
      heading: parseFloat(getComputedStyle(element).fontSize),
      subtitle: parseFloat(
        getComputedStyle(element.nextElementSibling).fontSize,
      ),
    }));
    const priorHeading =
      width <= 639
        ? Math.min(60, Math.max(42, width * 0.11))
        : Math.min(96, Math.max(54, width * 0.068));
    const priorSubtitle = Math.min(25, Math.max(18, width * 0.018));
    assert.ok(
      Math.abs(sizes.heading - priorHeading * 0.8) < 0.02,
      `heading reduced 20% at ${width}`,
    );
    assert.ok(
      Math.abs(sizes.subtitle - priorSubtitle * 0.8) < 0.02,
      `subtitle reduced 20% at ${width}`,
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `overflow at ${width}`,
    );
  }
  const art = await page
    .getByRole("region", { name: "UNIT Artist" })
    .boundingBox();
  const login = await page.locator("#login").boundingBox();
  assert.ok(login.x >= art.x + art.width - 1, "desktop login right of artwork");
  const footerBox = await page.locator("footer").boundingBox();
  assert.ok(
    footerBox.y >= art.y + art.height - 1,
    "waitlist below the entire first row",
  );
  assert.ok(footerBox.y >= login.y + login.height - 1, "waitlist below login");
  const surface = await page
    .locator('section[aria-labelledby="unit-title"]')
    .boundingBox();
  const grid = page.locator('[data-slot="interactive-grid"]');
  await page.waitForFunction(
    () =>
      document.querySelectorAll('[data-slot="interactive-grid"] rect').length >
      0,
  );
  assert.equal(
    await grid.evaluate((element) => getComputedStyle(element).pointerEvents),
    "none",
  );
  await page.mouse.move(
    surface.x + surface.width * 0.55,
    surface.y + surface.height * 0.65,
  );
  await page.waitForFunction(() =>
    document.querySelector(
      '[data-slot="interactive-grid"] rect[data-active="true"]',
    ),
  );
  const first = grid.locator('rect[data-active="true"]');
  assert.equal(Number(await first.getAttribute("width")), 41.6);
  assert.equal(Number(await first.getAttribute("height")), 41.6);
  const firstX = await first.getAttribute("x");
  const firstY = await first.getAttribute("y");
  assert.equal(
    await first.evaluate((element) => getComputedStyle(element).fillOpacity),
    "0.15",
  );
  await page.mouse.move(
    surface.x + surface.width * 0.8,
    surface.y + surface.height * 0.7,
  );
  await page.waitForFunction(
    ({ x, y }) => {
      const active = document.querySelector(
        '[data-slot="interactive-grid"] rect[data-active="true"]',
      );
      return (
        active &&
        (active.getAttribute("x") !== x || active.getAttribute("y") !== y)
      );
    },
    { x: firstX, y: firstY },
  );
  const previous = grid.locator(`rect[x="${firstX}"][y="${firstY}"]`);
  assert.equal(
    await previous.evaluate(
      (element) => getComputedStyle(element).transitionDuration,
    ),
    "1s",
  );
  await page.waitForFunction(
    ({ x, y }) =>
      Number(
        getComputedStyle(
          document.querySelector(
            `[data-slot="interactive-grid"] rect[x="${x}"][y="${y}"]`,
          ),
        ).fillOpacity,
      ) === 0,
    { x: firstX, y: firstY },
  );
  await page.mouse.move(0, 0);
  await page.waitForFunction(
    () =>
      !document.querySelector(
        '[data-slot="interactive-grid"] rect[data-active="true"]',
      ),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForFunction(
    () =>
      document.querySelectorAll('[data-slot="interactive-grid"] rect')
        .length === 0,
  );
  assert.equal(
    await page
      .locator("#unit-title")
      .evaluate(
        (element) => getComputedStyle(element.parentElement).animationName,
      ),
    "none",
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.waitForFunction(
    () =>
      getComputedStyle(document.querySelector("#unit-title").parentElement)
        .opacity === "1" &&
      getComputedStyle(document.querySelector("aside")).opacity === "1",
  );
  await page.screenshot({
    path: `${output}/desktop.png`,
    fullPage: true,
  });
  await page.setViewportSize({ width: 375, height: 812 });
  const heading = await page.locator("h1").boundingBox();
  const mobileLogin = await page.locator("#login").boundingBox();
  assert.ok(
    mobileLogin.y > heading.y + heading.height,
    "mobile login below artwork",
  );
  await page.screenshot({
    path: `${output}/mobile.png`,
    fullPage: true,
  });
  assert.deepEqual(
    external,
    [],
    "no external marketing requests before interaction",
  );
  await page.getByRole("link", { name: "Войти", exact: true }).click();
  assert.equal(
    new URL(page.url()).hash,
    "#login",
    "artwork overlay keeps the login link clickable",
  );
  await page
    .locator("#login")
    .getByRole("button", { name: "Забыли пароль?", exact: true })
    .click();
  await page.getByRole("alert").filter({ hasText: "Введите почту" }).waitFor();
  const waitlist = page.locator("#waitlist-form");
  await waitlist.getByLabel("Ваш Telegram").fill("bad link");
  await waitlist
    .getByRole("button", { name: "Записаться", exact: true })
    .click();
  await waitlist.getByRole("alert").waitFor();
  await waitlist.getByLabel("Ваш Telegram").fill("@unit_preview_test");
  await page.route(
    "**/api/waitlist",
    (route) =>
      route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({ error: "STORAGE_UNAVAILABLE" }),
      }),
    { times: 1 },
  );
  await waitlist
    .getByRole("button", { name: "Записаться", exact: true })
    .click();
  await waitlist
    .getByRole("alert")
    .filter({ hasText: "Не удалось записаться" })
    .waitFor();
  assert.equal(
    await page.getByText("Вы в листе ожидания", { exact: true }).count(),
    0,
  );
  await waitlist
    .getByRole("button", { name: "Записаться", exact: true })
    .click();
  await page.getByText("Вы в листе ожидания", { exact: true }).waitFor();
  const loginPanel = page.locator("#login");
  await loginPanel.getByRole("button", { name: "Артист", exact: true }).click();
  assert.equal(
    await loginPanel
      .getByRole("button", { name: "Артист", exact: true })
      .getAttribute("aria-pressed"),
    "true",
  );
  assert.equal(
    await loginPanel
      .getByRole("link", { name: "Создать аккаунт", exact: true })
      .getAttribute("href"),
    "/signup?role=artist",
  );
  await loginPanel
    .getByRole("link", { name: "Создать аккаунт", exact: true })
    .click();
  await page
    .getByRole("textbox", { name: "Имя артиста", exact: true })
    .waitFor();
  await page.goto(origin + "/signup?role=label");
  await page
    .getByRole("textbox", { name: "Название лейбла", exact: true })
    .waitFor();
  await page.goto(origin + "/login");
  await page
    .getByRole("button", { name: "Артист Кабинет артиста", exact: true })
    .click();
  await page.getByRole("textbox", { name: "Почта", exact: true }).waitFor();
  assert.match(
    await page.locator("meta[name=robots]").getAttribute("content"),
    /noindex/,
  );
  assert.deepEqual(errors, []);
  const touchContext = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });
  const touchPage = await touchContext.newPage();
  await touchPage.goto(origin);
  assert.equal(
    await touchPage.evaluate(() => matchMedia("(pointer: fine)").matches),
    false,
  );
  await touchPage.mouse.move(150, 200);
  assert.equal(
    await touchPage.locator('[data-slot="interactive-grid"] rect').count(),
    0,
    "no decorative grid on touch",
  );
  await touchContext.close();
  console.log(
    "PASS UNIT Artist landing, image/feedback removal, bottom waitlist, seven widths, login placement, reset validation, role signup, dedicated login, metadata and no external marketing requests",
  );
} finally {
  await browser.close();
}
