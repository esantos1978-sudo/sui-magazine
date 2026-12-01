// Verificación visual y de estilos computados del estado «después».
// Uso: node scripts/a11y-visual.mjs [BASE_URL]
// Guarda capturas en %TEMP%/sui-a11y/shots y vuelca los estilos comprobados.
import { mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? process.argv[2] ?? "http://127.0.0.1:3123";
const OUT = join(tmpdir(), "sui-a11y", "shots");
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch();

/** Abre una ruta con las animaciones ya resueltas (sin scroll suave). */
const open = async (route, viewport, options = {}) => {
  const context = await browser.newContext({
    viewport,
    isMobile: viewport.width < 768,
    hasTouch: viewport.width < 768,
    deviceScaleFactor: 2,
    ...options,
  });
  const page = await context.newPage();
  await page.goto(`${BASE}${route}`, { waitUntil: "load" });
  await page.waitForTimeout(300);
  await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
  return { context, page };
};

const checks = [];
const record = (label, value) => checks.push({ label, value: String(value) });

const styleOf = (page, locator) =>
  locator.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      color: style.color,
      backgroundColor: style.backgroundColor,
      outlineColor: style.outlineColor,
      outlineWidth: style.outlineWidth,
      outlineStyle: style.outlineStyle,
    };
  });

const desktop = { width: 1440, height: 900 };
const mobile = { width: 375, height: 812 };

// 1. Portada: antetítulo y entradilla sobre la foto del hero.
{
  const { context, page } = await open("/", desktop);
  const hero = page.locator("section").first();
  await hero.screenshot({ path: join(OUT, "desktop-home-hero.png") });
  record("/ desktop antetítulo", (await styleOf(page, page.locator("main p").first())).color);
  await context.close();
}

// 2. Portada en móvil: mismo hero, otro recorte de la foto.
{
  const { context, page } = await open("/", mobile);
  await page.locator("section").first().screenshot({ path: join(OUT, "mobile-home-hero.png") });
  await context.close();
}

// 3. Menú móvil abierto (numerales ornamentales + foco en «Cerrar»).
{
  const { context, page } = await open("/", mobile);
  await page.locator('button[aria-controls="mobile-menu"]').click();
  await page.waitForTimeout(600);
  record(
    "foco tras abrir",
    await page.evaluate(() => document.activeElement?.textContent?.trim().slice(0, 20)),
  );
  await page.screenshot({ path: join(OUT, "mobile-menu.png") });
  const numerals = page.locator('div[role="dialog"] span[aria-hidden="true"].tabular-nums');
  const count = await numerals.count();
  if (count > 0) {
    record("menú móvil numeral", (await styleOf(page, numerals.first())).color);
    record("menú móvil numeral activo", (await styleOf(page, numerals.last())).color);
  }
  record("menú móvil numerales", count);
  await context.close();
}

// 4. /guia: bloque oscuro con el acento claro y tabla con foco visible.
{
  const { context, page } = await open("/guia", desktop);
  const darkNumeral = page.locator("span.text-sage-light").first();
  if (await darkNumeral.count()) {
    record("/guia numeral sobre oscuro", (await styleOf(page, darkNumeral)).color);
    await darkNumeral.scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    await page.screenshot({ path: join(OUT, "desktop-guia-dark.png") });
  } else {
    record("/guia numeral sobre oscuro", "no encontrado");
  }

  const region = page.locator('main [role="region"]').first();
  if (await region.count()) {
    record("/guia región rol", await region.getAttribute("role"));
    record("/guia región aria-label", await region.getAttribute("aria-label"));
    record("/guia región tabindex", await region.getAttribute("tabindex"));
    await region.focus();
    await page.waitForTimeout(200);
    const style = await styleOf(page, region);
    record("/guia región outline", `${style.outlineStyle} ${style.outlineWidth} ${style.outlineColor}`);
    await region.scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    await page.screenshot({ path: join(OUT, "desktop-guia-table-focus.png") });
  } else {
    record("/guia región", "no encontrada");
  }
  await context.close();
}

// 5. /marcas: hero con overlay reforzado y su antetítulo.
{
  const { context, page } = await open("/marcas", desktop);
  await page.locator("section").first().screenshot({ path: join(OUT, "desktop-marcas-hero.png") });
  record("/marcas antetítulo", (await styleOf(page, page.locator("main p").first())).color);
  await context.close();
}

// 6. /legal: el antetítulo que quedaba al límite (3.52:1 en el peor píxel).
{
  const { context, page } = await open("/legal", desktop);
  await page.locator("section").first().screenshot({ path: join(OUT, "desktop-legal-hero.png") });
  record("/legal antetítulo", (await styleOf(page, page.locator("main p").first())).color);
  await context.close();
}

await browser.close();

console.log(`capturas: ${OUT}`);
for (const check of checks) console.log(`  ${check.label.padEnd(30)} ${check.value}`);
