// Contraste real del texto sobre fotografías de hero.
//
// Metodología: se oculta el texto (visibility:hidden, sin alterar layout), se
// captura la región exacta que ocupa y se calculan los ratios WCAG de esa
// región píxel a píxel —componiendo el alfa del color de texto sobre el píxel
// de fondo real—. Se informa la mediana (p50) y el peor 5 % (p05), que es el
// criterio realista de legibilidad sobre fondos variables.
import { mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3123";
const LABEL = process.argv[2] ?? "snapshot";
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

/** Marca y describe los textos apoyados en una imagen a sangre. */
const collect = () => {
  const found = [];
  for (const section of document.querySelectorAll("section")) {
    const image = section.querySelector("img");
    const overlay = [...section.children].find((child) =>
      String(child.className ?? "").includes("absolute inset-0"),
    );
    if (!image || !overlay) continue;
    for (const element of section.querySelectorAll(
      "p, h1, h2, h3, blockquote, span, a",
    )) {
      if (element.closest('[aria-hidden="true"]')) continue;
      const own = [...element.childNodes].some(
        (node) => node.nodeType === 3 && node.textContent.trim().length > 1,
      );
      if (!own) continue;
      const style = getComputedStyle(element);
      const index = found.length;
      element.dataset.photoTarget = String(index);
      found.push({
        index,
        text: element.textContent.trim().slice(0, 44).replace(/\s+/g, " "),
        color: style.color,
        fontSize: Number.parseFloat(style.fontSize),
        fontWeight: style.fontWeight,
      });
    }
  }
  return found;
};

/** Centra el elemento en la vista y devuelve su rectángulo ya estable. */
const scrollAndRect = ({ index }) => {
  const element = document.querySelector(`[data-photo-target="${index}"]`);
  if (!element) return null;
  element.scrollIntoView({ block: "center", inline: "center" });
  let rect = element.getBoundingClientRect();
  // Evita que la cabecera fija contamine el fondo capturado.
  if (rect.y < 100 && window.scrollY > 0) {
    window.scrollBy(0, rect.y - 100);
    rect = element.getBoundingClientRect();
  }
  if (rect.width <= 8 || rect.height <= 8) return null;
  // El clip debe caber dentro del viewport: recortamos el área visible.
  const x = Math.max(0, Math.round(rect.x));
  const y = Math.max(0, Math.round(rect.y));
  const width = Math.max(2, Math.min(Math.round(rect.width), window.innerWidth - x));
  const height = Math.max(2, Math.min(Math.round(rect.height), window.innerHeight - y));
  return { x, y, width, height };
};

/** Muestra u oculta por índice para capturar el fondo limpio. */
const toggle = ({ index, hidden }) => {
  const element = document.querySelector(`[data-photo-target="${index}"]`);
  if (!element) return false;
  element.style.visibility = hidden ? "hidden" : "";
  return true;
};

/** Ratios WCAG por píxel para varios colores candidatos en una sola pasada. */
const ratioCandidates = async ({ dataUrl, colors, needed }) => {
  const image = new Image();
  image.src = dataUrl;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  const context = canvas.getContext("2d");
  context.drawImage(image, 0, 0);
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  const linear = (value) => {
    const v = value / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const luminance = (r, g, b) =>
    0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);

  const parsed = colors.map((color) => {
    const parts = color.match(/[\d.]+/g).map(Number);
    return {
      color,
      r: parts[0],
      g: parts[1],
      b: parts[2],
      a: parts.length > 3 ? parts[3] : 1,
    };
  });
  const buckets = parsed.map(() => []);

  for (let i = 0; i < data.length; i += 4) {
    const br = data[i];
    const bgc = data[i + 1];
    const bb = data[i + 2];
    const bgLum = luminance(br, bgc, bb);
    parsed.forEach((candidate, index) => {
      const fgLum =
        candidate.a === 1
          ? luminance(candidate.r, candidate.g, candidate.b)
          : luminance(
              candidate.r * candidate.a + br * (1 - candidate.a),
              candidate.g * candidate.a + bgc * (1 - candidate.a),
              candidate.b * candidate.a + bb * (1 - candidate.a),
            );
      const [light, dark] = fgLum > bgLum ? [fgLum, bgLum] : [bgLum, fgLum];
      buckets[index].push((light + 0.05) / (dark + 0.05));
    });
  }

  return parsed.map((candidate, index) => {
    const ratios = buckets[index].sort((a, b) => a - b);
    const pick = (q) =>
      ratios[Math.min(ratios.length - 1, Math.floor(ratios.length * q))];
    const below = ratios.filter((value) => value < needed).length;
    return {
      color: candidate.color,
      p05: pick(0.05),
      p50: pick(0.5),
      failShare: below / ratios.length,
    };
  });
};

/**
 * Colores candidatos para texto claro sobre fotografía. `actual` se sustituye
 * por el color computado del elemento, de modo que la primera columna siempre
 * es el estado real del sitio.
 */
const LIGHT_CANDIDATES = [
  "rgb(214, 211, 209)",
  "rgb(231, 229, 228)",
  "rgb(245, 245, 244)",
  "rgba(255, 255, 255, 0.7)",
  "rgba(255, 255, 255, 0.85)",
  "rgba(255, 255, 255, 0.9)",
  "rgb(255, 255, 255)",
];

const browser = await chromium.launch();
const rows = [];
const skipped = [];

for (const viewport of VIEWPORTS) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    isMobile: viewport.name === "mobile",
    hasTouch: viewport.name === "mobile",
  });
  const page = await context.newPage();

  for (const route of ROUTES) {
    await page.goto(`${BASE}${route}`, { waitUntil: "load" });
    await page.waitForTimeout(300);
    // El sitio usa `scroll-behavior: smooth`: sin desactivarlo, el rect que se
    // mide y la captura no coinciden con la posición final del elemento.
    await page.addStyleTag({
      content: "html { scroll-behavior: auto !important; }",
    });
    const targets = await page.evaluate(collect);

    for (const target of targets) {
      const rect = await page.evaluate(scrollAndRect, { index: target.index });
      if (!rect) continue;
      const ok = await page.evaluate(toggle, {
        index: target.index,
        hidden: true,
      });
      if (!ok) continue;
      let buffer;
      try {
        buffer = await page.screenshot({ clip: rect, animations: "disabled" });
      } catch (error) {
        skipped.push(
          `${viewport.name} ${route} #${target.index} "${target.text}" ${JSON.stringify(rect)} :: ${String(error.message).split("\n")[0]}`,
        );
      } finally {
        await page.evaluate(toggle, { index: target.index, hidden: false });
      }
      if (!buffer) continue;

      const needed =
        target.fontSize >= 24 ||
        (target.fontSize >= 18.66 && Number(target.fontWeight) >= 700)
          ? 3
          : 4.5;

      const stats = await page.evaluate(ratioCandidates, {
        dataUrl: `data:image/png;base64,${buffer.toString("base64")}`,
        colors: [target.color, ...LIGHT_CANDIDATES],
        needed,
      });

      rows.push({
        viewport: viewport.name,
        route,
        text: target.text,
        color: target.color,
        fontSize: Math.round(target.fontSize),
        needed,
        current: stats[0],
        candidates: stats.slice(1),
      });
    }
  }

  await context.close();
}

await browser.close();

const fixed = (value) => value.toFixed(2).padStart(5);
console.log(
  `${"vista".padEnd(8)}${"ruta".padEnd(36)}${"texto".padEnd(30)}${"px".padEnd(4)}${"actual p05".padEnd(12)}${"req".padEnd(6)}estado`,
);
let failures = 0;
for (const row of rows) {
  const ok = row.current.p05 >= row.needed;
  if (!ok) failures += 1;
  console.log(
    `${row.viewport.padEnd(8)}${row.route.padEnd(36)}${row.text.padEnd(30)}${String(row.fontSize).padEnd(4)}${fixed(row.current.p05).padEnd(12)}${String(row.needed).padEnd(6)}${ok ? "OK" : "FALLA"}`,
  );
}
console.log(
  `\n${rows.length} textos sobre fotografía · ${rows.length - failures} cumplen p05 ≥ requisito · ${failures} por debajo`,
);

if (skipped.length) {
  console.log(`\n-- capturas omitidas (${skipped.length}) --`);
  for (const line of skipped) console.log(`  ${line}`);
}

// Detalle completo: p05 de cada color candidato, útil para comparar valores
// antiguos y nuevos sobre exactamente el mismo fondo fotográfico.
if (process.argv.includes("detalle")) {
  console.log("\n-- p05 por color candidato (requisito entre paréntesis) --");
  for (const row of rows) {
    const options = row.candidates
      .map((candidate) => `${candidate.color.replace(/\s/g, "")}=${candidate.p05.toFixed(2)}`)
      .join("  ");
    console.log(
      `${row.viewport.padEnd(8)}${row.route.padEnd(34)}${row.text.slice(0, 26).padEnd(28)}${String(row.needed)}  actual ${row.current.color.replace(/\s/g, "")}=${row.current.p05.toFixed(2)}  ${options}`,
    );
  }
}

// Candidatos: el color más tenue que alcanza el requisito en el peor 5 % de píxeles.
console.log(
  `\n-- candidatos (p05) para los textos que no alcanzan el requisito --\n`,
);
for (const row of rows) {
  if (row.current.p05 >= row.needed) continue;
  const options = row.candidates
    .map(
      (candidate) =>
        `${candidate.color.replace(/\s/g, "")} ${candidate.p05.toFixed(2)} (${(candidate.failShare * 100).toFixed(1)}% px)`,
    )
    .join("  |  ");
  console.log(
    `${row.viewport} ${row.route} · ${row.text}\n   actual ${row.color} ${row.current.p05.toFixed(2)} → ${options}\n`,
  );
}

await writeFile(
  join(OUT_DIR, `photo-${LABEL}.json`),
  JSON.stringify(rows, null, 2),
  "utf8",
);
