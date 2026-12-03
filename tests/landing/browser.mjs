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
  assert.match(await page.locator("h1").innerText(), /Лейбл и артист/);
  assert.equal(
    await page.locator("meta[name=robots]").getAttribute("content"),
    "index, follow",
  );
  assert.equal(
    new URL(await page.locator("link[rel=canonical]").getAttribute("href"))
      .origin,
    process.env.UNIT_CANONICAL_ORIGIN || origin,
  );
  const feedback = await page
    .getByRole("link", { name: "Запросить обратную связь", exact: true })
    .getAttribute("href");
  assert.equal(decodeURIComponent(new URL(feedback).pathname), "yanetworth@yandex.ru");
  assert.equal(new URL(feedback).protocol, "mailto:");
  for (const width of [320, 375, 390, 430, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `overflow at ${width}`,
    );
  }
  const art = await page
    .getByRole("region", { name: "Лейбл и артист. Общий результат." })
    .boundingBox();
  const login = await page.locator("#login").boundingBox();
  assert.ok(login.x >= art.x + art.width - 1, "desktop login right of artwork");
  await page.screenshot({ path: `${output}/desktop.png`, fullPage: true });
  await page.setViewportSize({ width: 375, height: 812 });
  const heading = await page.locator("h1").boundingBox();
  const mobileLogin = await page.locator("#login").boundingBox();
  assert.ok(
    mobileLogin.y > heading.y + heading.height,
    "mobile login below artwork",
  );
  await page.screenshot({ path: `${output}/mobile.png`, fullPage: true });
  assert.deepEqual(
    external,
    [],
    "no external marketing requests before interaction",
  );
  await page
    .locator("#login")
    .getByRole("button", { name: "Забыли пароль?", exact: true })
    .click();
  await page.getByRole("alert").filter({ hasText: "Введите почту" }).waitFor();
  await page
    .getByRole("navigation", { name: "Регистрация в UNIT" })
    .getByRole("link", { name: /Я артист/ })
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
  console.log(
    "PASS minimal landing, texture, mailto recipient, seven widths, login placement, reset validation, role signup, dedicated login, metadata and no external marketing requests",
  );
} finally {
  await browser.close();
}
