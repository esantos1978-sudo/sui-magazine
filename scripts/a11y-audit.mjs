// Auditoría de accesibilidad (axe-core) sobre las 31 rutas del sitio.
// Uso: node scripts/a11y-audit.mjs <etiqueta>   (p. ej. "before" / "after")
// Requiere el sitio arrancado en BASE_URL. Ver scripts/a11y-README.md.
import { AxeBuilder } from "@axe-core/playwright";
import { mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3123";
const LABEL = process.argv[2] ?? "run";
const OUT_DIR = join(tmpdir(), "sui-a11y");
await mkdir(OUT_DIR, { recursive: true });

const ROUTES = [
  "/",
  "/guia",
  "/tecnologia",
  "/tecnologia/innovacion",
  "/tecnologia/sistemas-inteligentes",
  "/tecnologia/sostenibilidad",
  "/bienestar",
  "/bienestar/higiene-personal-movilidad-reducida",
  "/bienestar/diseno-bano-accesible",
  "/bienestar/envejecer-en-casa-bano",
  "/bienestar/tecnologia-higiene-asistida",
  "/diseno",
  "/diseno/arquitectura",
  "/diseno/interiorismo-bano-contemporaneo",
  "/diseno/diseno-inodoros-inteligentes",
  "/marcas",
  "/marcas/toto",
  "/actualidad",
  "/seleccion",
  "/funcionalidades",
  "/profesionales",
  "/soluciones",
  "/sobre-el-magazine",
  "/metodologia",
  "/contacto",
  "/legal",
  "/articulos/bide-japones-sostenibilidad",
  "/articulos/tapa-inteligente",
  "/articulos/guia-instalacion",
  "/articulos/mejores-bides-presupuesto",
  "/articulos/bano-espanol-adaptaciones",
];

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 375, height: 812 },
];

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

/** Reduce el resultado de axe a lo estrictamente necesario para comparar. */
const serialize = (results) => ({
  violations: results.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    help: violation.help,
    nodes: violation.nodes.map((node) => ({
      target: node.target.join(" "),
      html: node.html.slice(0, 240),
      summary: (node.failureSummary ?? "").split("\n").slice(0, 3).join(" | "),
      data: node.any?.[0]?.data ?? null,
    })),
  })),
  incomplete: results.incomplete
    .filter((item) => item.id === "color-contrast")
    .map((item) => ({
      id: item.id,
      nodes: item.nodes.map((node) => ({
        target: node.target.join(" "),
        html: node.html.slice(0, 200),
        summary: (node.failureSummary ?? "").split("\n").slice(0, 2).join(" | "),
      })),
    })),
});

const browser = await chromium.launch();
const report = { label: LABEL, base: BASE, axes: {}, viewports: {} };

for (const viewport of VIEWPORTS) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    isMobile: viewport.name === "mobile",
    hasTouch: viewport.name === "mobile",
  });
  const page = await context.newPage();
  report.viewports[viewport.name] = {};
  let done = 0;

  for (const route of ROUTES) {
    await page.goto(`${BASE}${route}`, { waitUntil: "load" });
    await page.evaluate(async () => {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 3000)),
      ]);
    });
    await page.waitForTimeout(150);

    const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    report.viewports[viewport.name][route] = serialize(results);
    done += 1;
    const failing = results.violations.filter(
      (violation) => violation.impact === "critical" || violation.impact === "serious",
    ).length;
    process.stdout.write(
      `[${LABEL}][${viewport.name}] ${String(done).padStart(2)}/${ROUTES.length} ${route} -> ${failing} graves\n`,
    );
  }

  await context.close();
}

await browser.close();
report.generatedAt = new Date().toISOString();

const file = join(OUT_DIR, `${LABEL}.json`);
await writeFile(file, JSON.stringify(report, null, 2), "utf8");
console.log(`\nJSON: ${file}`);
