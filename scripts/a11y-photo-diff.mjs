// Resumen antes/después del texto sobre fotografía.
//
// El color antiguo de cada rol está entre los candidatos medidos sobre el mismo
// fondo, de modo que la comparación usa exactamente los mismos píxeles:
//   antetítulo: stone-300  rgb(214,211,209)  (portada: blanco al 70 %)
//   entradilla: stone-200  rgb(231,229,228)
//   titular:    blanco (sin cambios)
import { readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const rows = JSON.parse(
  await readFile(join(tmpdir(), "sui-a11y", "photo-after.json"), "utf8"),
);

const LEGACY = {
  antetítulo: ["rgb(214, 211, 209)", "rgba(255, 255, 255, 0.7)"],
  entradilla: ["rgb(231, 229, 228)"],
  titular: [],
};

const roleOf = (row) => {
  if (row.fontSize >= 40) return "titular";
  if (row.fontSize <= 13) return "antetítulo";
  return "entradilla";
};

const detail = [];

for (const row of rows) {
  const role = roleOf(row);
  const legacyColors = LEGACY[role];
  // Solo se compara contra el color antiguo cuando el nuevo es el token de texto
  // sobre foto; el resto de roles (titular blanco, cita de /guia) no cambiaron.
  const legacy =
    row.current.color === "rgb(245, 245, 244)"
      ? row.candidates.find((candidate) => legacyColors.includes(candidate.color))
      : undefined;
  detail.push({
    role,
    viewport: row.viewport,
    route: row.route,
    text: row.text,
    needed: row.needed,
    before: legacy ? legacy.p05 : row.current.p05,
    after: row.current.p05,
  });
}

const roles = ["antetítulo", "entradilla", "titular"];
const quantile = (values, q) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * q))];
};

console.log(
  "rol            n   antes p05 (min / p50)   después p05 (min / p50)   antes < AA   después < AA",
);
for (const role of roles) {
  const list = detail.filter((item) => item.role === role);
  if (!list.length) continue;
  const before = list.map((item) => item.before);
  const after = list.map((item) => item.after);
  const failBefore = list.filter((item) => item.before < item.needed).length;
  const failAfter = list.filter((item) => item.after < item.needed).length;
  console.log(
    `${role.padEnd(14)} ${String(list.length).padStart(3)}   ${quantile(before, 0).toFixed(2)} / ${quantile(before, 0.5).toFixed(2)}            ${quantile(after, 0).toFixed(2)} / ${quantile(after, 0.5).toFixed(2)}              ${String(failBefore).padStart(3)}          ${String(failAfter).padStart(3)}`,
  );
}

console.log("\npeores casos antes (5 por rol):");
for (const role of roles) {
  const list = detail
    .filter((item) => item.role === role)
    .sort((a, b) => a.before - b.before)
    .slice(0, 5);
  for (const item of list) {
    console.log(
      `  ${role.padEnd(12)} ${item.viewport.padEnd(8)} ${item.route.padEnd(32)} ${item.before.toFixed(2)} -> ${item.after.toFixed(2)} (req ${item.needed})  ${item.text.slice(0, 34)}`,
    );
  }
}

console.log("\ntodas las filas:");
for (const item of detail) {
  console.log(
    `  ${item.viewport.padEnd(8)}${item.route.padEnd(34)}${item.role.padEnd(13)}${item.before.toFixed(2)} -> ${item.after.toFixed(2)}`,
  );
}
