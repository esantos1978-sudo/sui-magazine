// Compara la auditoría axe antes/después y resume el delta por regla y por ruta.
import { readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = join(tmpdir(), "sui-a11y");
const read = async (label) =>
  JSON.parse(await readFile(join(dir, `${label}.json`), "utf8"));

const before = await read("before");
const after = await read("after");
const viewports = Object.keys(after.viewports);

const tally = (report) => {
  const byRule = new Map();
  const byRoute = new Map();
  let violations = 0;
  let nodes = 0;
  let incomplete = 0;
  for (const viewport of viewports) {
    for (const [route, result] of Object.entries(report.viewports[viewport] ?? {})) {
      violations += result.violations.length;
      for (const violation of result.violations) {
        nodes += violation.nodes.length;
        const key = `${violation.id} [${violation.impact}]`;
        byRule.set(key, (byRule.get(key) ?? 0) + violation.nodes.length);
        byRoute.set(`${viewport} ${route}`, (byRoute.get(`${viewport} ${route}`) ?? 0) + violation.nodes.length);
      }
      for (const item of result.incomplete) incomplete += item.nodes.length;
    }
  }
  return { byRule, byRoute, violations, nodes, incomplete };
};

const a = tally(before);
const b = tally(after);

console.log(`vistas comparadas: ${viewports.join(", ")}`);
console.log(`rutas por vista: ${Object.keys(after.viewports[viewports[0]]).length}`);
console.log("");
console.log(`violaciones (instancias ruta×vista): ${a.violations} -> ${b.violations}`);
console.log(`nodos afectados:                     ${a.nodes} -> ${b.nodes}`);
console.log(`nodos 'incomplete' (color-contrast): ${a.incomplete} -> ${b.incomplete}`);
console.log("");
console.log("por regla (nodos):");
const rules = new Set([...a.byRule.keys(), ...b.byRule.keys()]);
for (const rule of [...rules].sort()) {
  console.log(`  ${String(a.byRule.get(rule) ?? 0).padStart(4)} -> ${String(b.byRule.get(rule) ?? 0).padStart(4)}  ${rule}`);
}

console.log("\nrutas con nodos antes (todas deben quedar en 0):");
const routes = new Set([...a.byRoute.keys(), ...b.byRoute.keys()]);
const dirty = [...routes]
  .map((route) => [route, a.byRoute.get(route) ?? 0, b.byRoute.get(route) ?? 0])
  .filter(([, from, to]) => from || to)
  .sort();
for (const [route, from, to] of dirty) {
  console.log(`  ${String(from).padStart(3)} -> ${String(to).padStart(3)}  ${route}`);
}

const newRules = [...b.byRule.keys()].filter((rule) => !a.byRule.has(rule));
console.log(`\nreglas nuevas tras el cambio: ${newRules.length ? newRules.join(" | ") : "ninguna"}`);

if (b.incomplete) {
  console.log("\nnodos pendientes de verificación manual (fondo no determinable):");
  const seen = new Map();
  for (const viewport of viewports) {
    for (const [route, result] of Object.entries(after.viewports[viewport])) {
      for (const item of result.incomplete) {
        for (const node of item.nodes) {
          const key = `${node.target} :: ${node.html.slice(0, 90)}`;
          if (!seen.has(key)) seen.set(key, []);
          seen.get(key).push(route);
        }
      }
    }
  }
  for (const [key, list] of seen) console.log(`  ${key}  [${[...new Set(list)].join(", ")}]`);
}
