// Inspecciona los nodos 'incomplete' de color-contrast para ver por qué axe no
// pudo determinarlos. Uso: node scripts/a11y-incomplete.mjs [etiqueta] [límite]
import { readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const label = process.argv[2] ?? "after";
const report = JSON.parse(
  await readFile(join(tmpdir(), "sui-a11y", `${label}.json`), "utf8"),
);
const limit = Number(process.argv[3] ?? 12);
let shown = 0;
const reasons = new Map();

for (const [viewport, routes] of Object.entries(report.viewports)) {
  for (const [route, result] of Object.entries(routes)) {
    for (const item of result.incomplete) {
      for (const node of item.nodes) {
        const reason = node.summary || "(sin resumen)";
        reasons.set(reason, (reasons.get(reason) ?? 0) + 1);
        if (shown < limit) {
          console.log(`\n[${viewport}] ${route}`);
          console.log(`  target : ${node.target}`);
          console.log(`  html   : ${node.html.slice(0, 160)}`);
          console.log(`  motivo : ${reason}`);
          shown += 1;
        }
      }
    }
  }
}

console.log("\n-- motivos agregados --");
for (const [reason, count] of [...reasons].sort((a, b) => b[1] - a[1])) {
  console.log(`${String(count).padStart(4)}  ${reason}`);
}
