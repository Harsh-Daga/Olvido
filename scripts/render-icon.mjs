#!/usr/bin/env node
/**
 * Render icon-source.svg → PNG via @resvg/resvg-js (no global CLI required).
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const icons = join(root, "apps/desktop/src-tauri/icons");
const svgPath = join(icons, "icon-source.svg");
const outPath = join(icons, "icon-1024.png");

const require = createRequire(import.meta.url);
let Resvg;
try {
  ({ Resvg } = require(join(root, "apps/desktop/node_modules/@resvg/resvg-js")));
} catch {
  // npx will install to temp; use dynamic import from package name
  const mod = await import("@resvg/resvg-js");
  Resvg = mod.Resvg;
}

const svg = readFileSync(svgPath, "utf8");
const resvg = new Resvg(svg, {
  fitTo: { mode: "width", value: 1024 },
  background: "#030508",
});
const png = resvg.render().asPng();
writeFileSync(outPath, png);
console.log(`wrote ${outPath} (${png.length} bytes)`);
