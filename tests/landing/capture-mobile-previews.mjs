// Marketing illustrations with fictional data. No database or authenticated sessions.
import { fileURLToPath } from "node:url";
const { chromium } = await import(
  process.env.UNIT_PLAYWRIGHT_MODULE || "playwright"
);
const { default: sharp } = await import(
  process.env.UNIT_SHARP_MODULE || "sharp"
);
const browser = await chromium.launch({
  executablePath:
    process.env.UNIT_CHROME_PATH ||
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
});
try {
  const page = await browser.newPage({
    viewport: { width: 900, height: 800 },
    deviceScaleFactor: 2,
  });
  await page.goto(new URL("./mobile-previews.html", import.meta.url).href);
  await page.evaluate(() => document.fonts.ready);
  for (const role of ["label", "artist"]) {
    const png = await page.locator("#" + role).screenshot();
    await sharp(png)
      .webp({ lossless: true, effort: 6 })
      .toFile(
        fileURLToPath(
          new URL(
            "../../public/landing/" + role + "-mobile.webp",
            import.meta.url,
          ),
        ),
      );
  }
} finally {
  await browser.close();
}
