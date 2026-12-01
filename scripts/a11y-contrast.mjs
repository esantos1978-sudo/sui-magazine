// Matriz de contraste WCAG 2.x para validar la paleta y los tokens semánticos.
const hex = (value) => {
  const clean = value.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(clean.slice(i, i + 2), 16) / 255);
};

const channel = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

const luminance = (value) => {
  const [r, g, b] = hex(value).map(channel);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const ratio = (a, b) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

const backgrounds = {
  "stone-50 #fafaf9": "#fafaf9",
  "stone-100 #f5f5f4": "#f5f5f4",
  "white #ffffff": "#ffffff",
};

const foregrounds = {
  "anterior stone-300 #d6d3d1": "#d6d3d1",
  "anterior stone-400 #a8a29e": "#a8a29e",
  "anterior stone-500 #78716c": "#78716c",
  "stone-600 #57534e (sin cambios)": "#57534e",
  "anterior sage #7a8b7c": "#7a8b7c",
  "anterior sage hover #6a7b6c": "#6a7b6c",
  "token sage #5c6b5e": "#5c6b5e",
  "token sage-deep #4d5a4f": "#4d5a4f",
  "token ink-muted #746d68": "#746d68",
};

const pad = (value, size) => String(value).padEnd(size);

console.log(
  `${pad("texto", 32)}${Object.keys(backgrounds)
    .map((bg) => pad(bg, 21))
    .join("")}`,
);
for (const [name, fg] of Object.entries(foregrounds)) {
  const cells = Object.values(backgrounds).map((bg) => pad(`${ratio(fg, bg).toFixed(2)}:1`, 21));
  console.log(`${pad(name, 32)}${cells.join("")}`);
}

console.log("\n-- texto blanco sobre acento --");
for (const [name, bg] of Object.entries({
  "#7a8b7c": "#7a8b7c",
  "#6a7b6c": "#6a7b6c",
  "#5c6b5e": "#5c6b5e",
  "#4d5a4f": "#4d5a4f",
})) {
  console.log(`  blanco sobre ${name}: ${ratio("#ffffff", bg).toFixed(2)}:1`);
}

console.log("\n-- texto claro sobre heroes oscuros (referencia) --");
for (const [name, fg] of Object.entries({
  "white": "#ffffff",
  "stone-100": "#f5f5f4",
  "stone-200 #e7e5e4": "#e7e5e4",
  "stone-300 #d6d3d1": "#d6d3d1",
  "stone-400 #a8a29e": "#a8a29e",
})) {
  for (const [bgName, bg] of Object.entries({
    "stone-950 #0c0a09": "#0c0a09",
    "stone-900 #1c1917": "#1c1917",
  })) {
    console.log(`  ${pad(name, 22)} sobre ${pad(bgName, 20)} ${ratio(fg, bg).toFixed(2)}:1`);
  }
}

console.log("\n-- texto claro sobre overlay 60% stone-950/60 sobre foto clara (#ffffff) --");
const overlay = (alpha, base, top) => {
  const [r1, g1, b1] = hex(base);
  const [r2, g2, b2] = hex(top);
  const mix = (a, b) => Math.round(255 * (a * (1 - alpha) + b * alpha));
  return `#${[mix(r1, r2), mix(g1, g2), mix(b1, b2)]
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("")}`;
};
for (const alpha of [0.35, 0.5, 0.6, 0.7, 0.75]) {
  const bg = overlay(alpha, "#ffffff", "#0c0a09");
  console.log(
    `  alpha ${alpha}: fondo ${bg} → stone-300 ${ratio("#d6d3d1", bg).toFixed(2)}:1 · stone-200 ${ratio("#e7e5e4", bg).toFixed(2)}:1 · white ${ratio("#ffffff", bg).toFixed(2)}:1`,
  );
}
