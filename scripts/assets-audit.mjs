// Inventario y validación de recursos visuales sobre las 31 rutas del sitio.
//
// Uso: node scripts/assets-audit.mjs [etiqueta]
//   Requiere el sitio arrancado en BASE_URL (por defecto http://127.0.0.1:3123).
//
// Comprueba, en escritorio (1440×900) y móvil (375×812):
//   - respuestas HTTP >= 400 de cualquier recurso bajo /images/ o /_next/image,
//   - <img> con naturalWidth 0 (recurso roto) o sin terminar de cargar,
//   - alt ausente, alt vacío (decorativa) y heurísticas de alt dudoso,
//   - deformación: object-fit "fill" con proporción distinta a la natural,
//   - resolución insuficiente: imagen ampliada por encima de su tamaño natural,
//   - y, contra el disco, la caja exacta de cada ruta /images/... (Linux y Vercel
//     distinguen mayúsculas; Windows no, así que el navegador no lo detectaría).
//
// Escribe el resultado en %TEMP%/sui-assets/<etiqueta>.json.
import { mkdir, readdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3123";
const LABEL = process.argv[2] ?? "run";
const OUT_DIR = join(tmpdir(), "sui-assets");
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

/** Heurísticas de alt dudoso: no juzgan la foto, solo señalan candidatos. */
const altFlags = (alt) => {
  if (alt === null || alt === undefined) return ["alt-ausente"];
  if (alt.trim() === "") return ["alt-vacio"];
  const flags = [];
  if (/\.(jpe?g|png|webp|avif|svg)$/i.test(alt.trim())) flags.push("alt-es-nombre-de-archivo");
  if (/^(imagen|foto|fotograf[ií]a|image|photo)\b/i.test(alt.trim())) flags.push("alt-generico");
  if (alt.trim().length > 125) flags.push("alt-demasiado-largo");
  return flags;
};

/** Devuelve la ruta pública del archivo, deshaciendo el optimizador de next/image. */
const normalizeSrc = (src) => {
  if (!src) return null;
  if (src.startsWith("/images/")) return src.split("?")[0];
  if (src.startsWith("/_next/image")) {
    const url = new URL(src, "http://localhost").searchParams.get("url");
    return url && url.startsWith("/images/") ? url.split("?")[0] : null;
  }
  return null;
};

const browser = await chromium.launch();
const results = [];
const httpErrors = new Map();
const imagePaths = new Set();

for (const viewport of VIEWPORTS) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
  });
  const page = await context.newPage();

  page.on("response", (response) => {
    const status = response.status();
    const url = response.url();
    if (status >= 400 && /\/images\/|\/_next\/image/.test(url) && !httpErrors.has(url)) {
      httpErrors.set(url, { status, url });
    }
  });
  page.on("pageerror", (error) => {
    results.push({
      viewport: viewport.name,
      route: null,
      kind: "pageerror",
      message: String(error).slice(0, 300),
    });
  });

  for (const route of ROUTES) {
    await page.goto(`${BASE}${route}`, { waitUntil: "load" });
    // Recorre la página para forzar las imágenes con carga diferida.
    await page.evaluate(async () => {
      const step = window.innerHeight * 0.8;
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
      window.scrollTo(0, 0);
      await new Promise((r) => setTimeout(r, 150));
    });

    const images = await page.$$eval("img", (nodes) =>
      nodes.map((img) => {
        const rect = img.getBoundingClientRect();
        return {
          src: img.getAttribute("src"),
          currentSrc: img.currentSrc || img.src,
          alt: img.hasAttribute("alt") ? img.getAttribute("alt") : null,
          ariaHidden: img.getAttribute("aria-hidden"),
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
          displayedWidth: Math.round(rect.width),
          displayedHeight: Math.round(rect.height),
          objectFit: getComputedStyle(img).objectFit,
          loading: img.getAttribute("loading"),
          complete: img.complete,
        };
      }),
    );

    for (const image of images) {
      // next/image sirve `/_next/image?url=%2Fimages%2F...`: se normaliza a la ruta
      // real del archivo para poder inventariarla y comprobarla contra el disco.
      const normalized = normalizeSrc(image.src);
      if (normalized) imagePaths.add(normalized);
      results.push({ viewport: viewport.name, route, kind: "img", asset: normalized, ...image });
    }
  }

  await context.close();
}

await browser.close();

/* ------------------------ caja exacta contra el disco ------------------------ */
const PUBLIC = resolve(process.cwd(), "public");
const readNames = async (dir) => {
  try {
    return await readdir(dir);
  } catch {
    return null;
  }
};

const caseChecks = [];
for (const rawPath of [...imagePaths].sort()) {
  const clean = decodeURIComponent(rawPath.split("?")[0]);
  const parts = clean.replace(/^\//, "").split("/");
  if (parts[0] !== "images") continue;
  let dir = PUBLIC;
  let missingAt = null;
  for (const part of parts.slice(0, -1)) {
    const names = await readNames(dir);
    if (!names || !names.includes(part)) {
      missingAt = part;
      break;
    }
    dir = join(dir, part);
  }
  let realName = null;
  if (!missingAt) {
    const names = await readNames(dir);
    realName = names?.find((name) => name === parts.at(-1)) ?? null;
  }
  caseChecks.push({ path: clean, existsExactly: Boolean(realName), realName, missingAt });
}

const payload = {
  base: BASE,
  label: LABEL,
  generatedAt: new Date().toISOString(),
  routes: ROUTES.length,
  viewports: VIEWPORTS.map((v) => v.name),
  caseChecks,
  httpErrors: [...httpErrors.values()],
  results,
};
await writeFile(join(OUT_DIR, `${LABEL}.json`), JSON.stringify(payload, null, 2));

/* --------------------------------- resumen --------------------------------- */
const imgNodes = results.filter((r) => r.kind === "img");
const broken = imgNodes.filter((i) => i.complete && i.naturalWidth === 0);
const missingAlt = imgNodes.filter((i) => i.alt === null);
const emptyAlt = imgNodes.filter((i) => i.alt === "");
const flaggedAlt = imgNodes
  .map((i) => ({ ...i, flags: altFlags(i.alt).filter((f) => f !== "alt-vacio") }))
  .filter((i) => i.flags.length > 0);
const distorted = imgNodes.filter(
  (i) =>
    i.naturalWidth > 0 &&
    i.objectFit === "fill" &&
    Math.abs(i.naturalWidth / i.naturalHeight - i.displayedWidth / i.displayedHeight) > 0.02,
);
const upscaled = imgNodes.filter(
  (i) => i.naturalWidth > 0 && i.displayedWidth > i.naturalWidth * 1.05,
);
const caseMismatch = caseChecks.filter((c) => !c.existsExactly);

console.log(`rutas: ${ROUTES.length} · vistas: ${VIEWPORTS.map((v) => v.name).join(", ")}`);
console.log(`<img> renderizadas: ${imgNodes.length} · rutas /images distintas: ${caseChecks.length}`);
console.log(`HTTP >= 400: ${httpErrors.size}`);
for (const error of httpErrors.values()) console.log(`  ${error.status} ${error.url}`);
console.log(`recursos que no existen en disco: ${caseMismatch.length}`);
for (const mismatch of caseMismatch)
  console.log(`  ${mismatch.path} (falta "${mismatch.missingAt ?? "el archivo"}")`);
console.log(`<img> rotas: ${broken.length}`);
for (const item of broken.slice(0, 10)) console.log(`  ${item.route} [${item.viewport}] ${item.src}`);
console.log(
  `alt ausente: ${missingAlt.length} · alt vacío: ${emptyAlt.length} · alt dudoso: ${flaggedAlt.length}`,
);
for (const item of flaggedAlt.slice(0, 10))
  console.log(`  ${item.flags.join(",")} — ${item.route} ${item.src}`);
console.log(`posible deformación (object-fit: fill): ${distorted.length}`);
for (const item of distorted.slice(0, 6))
  console.log(
    `  ${item.route} ${item.src} ${item.naturalWidth}×${item.naturalHeight} → ${item.displayedWidth}×${item.displayedHeight}`,
  );
console.log(`ampliadas por encima de su resolución: ${upscaled.length}`);
for (const item of upscaled.slice(0, 6))
  console.log(
    `  ${item.route} ${item.src} natural ${item.naturalWidth}px · mostrada ${item.displayedWidth}px`,
  );
const pageErrors = results.filter((r) => r.kind === "pageerror");
console.log(`errores JS de página: ${pageErrors.length}`);
for (const error of pageErrors.slice(0, 6)) console.log(`  ${error.message}`);
console.log(`informe: ${join(OUT_DIR, `${LABEL}.json`)}`);
