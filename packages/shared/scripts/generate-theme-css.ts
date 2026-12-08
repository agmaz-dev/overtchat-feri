/**
 * Generates theme outputs from `src/theme/tokens.ts`:
 *   - `src/theme.css`  — `oklch()` values for web (consumed by Tailwind v4)
 *   - `src/theme.rn.ts` — sRGB hex values for React Native, which can't parse
 *                         CSS Color Level 4 functional notation. Same key
 *                         shape as the source TS tokens, just hex strings.
 *   - `src/theme.backgrounds.ts` — opaque hex colors for browser chrome
 *
 * Run via `npm run theme:generate -w packages/shared` after edits to tokens.
 * Outputs are committed so consumers don't need a build step.
 */

import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { converter, formatCss, formatHex8, parse } from "culori";
import {
  ACCENT_OPTIONS,
  ANTHRAZIT_TOKENS,
  DEFAULT_ACCENT_ID,
  chartTokens,
  darkTokens,
  lightTokens,
  radiusBaseRem,
  sidebarDark,
  sidebarLight,
  type ColorTokens,
  type AccentId,
  type SidebarTokens,
} from "../src/theme/tokens";

const __dirname = dirname(fileURLToPath(import.meta.url));
const cssOut = resolve(__dirname, "../src/theme.css");
const rnOut = resolve(__dirname, "../src/theme.rn.ts");

const toOklch = converter("oklch");

/** Palette generation stays build-time only; apps consume the generated colors. */
function tintTokens<T extends ColorTokens | SidebarTokens>(tokens: T, id: AccentId): T {
  const { hue } = ACCENT_OPTIONS.find((option) => option.id === id)!;
  return Object.fromEntries(Object.entries(tokens).map(([key, value]) => {
    const color = toOklch(value);
    if (!color) throw new Error(`Invalid theme color: ${key}=${value}`);
    // Keep semantic danger colors and achromatic borders intact.
    if (key === "destructive" || color.c === 0) return [key, value];
    const achromatic = id === "neutral" || id === "anthrazit";
    return [key, formatCss({ ...color, h: hue, c: achromatic ? 0 : color.c })];
  })) as T;
}

const fmt = (n: number) => Number(n.toFixed(3));
const ok = (l: number, c: number, h: number) => `oklch(${fmt(l)} ${fmt(c)} ${h})`;

/** Deeper, more saturated accents (agreed in the preview, Dec 2026). */
function vividOverrides(id: AccentId, scheme: "light" | "dark"): Record<string, string> {
  if (id === "anthrazit") return { ...ANTHRAZIT_TOKENS[scheme] };
  const { hue: h, chroma: c } = ACCENT_OPTIONS.find((option) => option.id === id)!;
  const lead = id === "graphite" ? 0.4 : id === "neutral" ? 0.5 : 0.52;
  if (scheme === "dark") {
    const primary = ok(lead, c, h);
    const ring = ok(Math.max(lead, 0.62), c, h);
    const fg = ok(0.99, Math.min(c, 0.005), h);
    return {
      primary, primaryForeground: fg, ring,
      sidebarPrimary: primary, sidebarPrimaryForeground: fg, sidebarRing: ring,
      accent: ok(0.3, c * 0.4, h), sidebarAccent: ok(0.3, c * 0.4, h),
      secondary: ok(0.29, c * 0.3, h), muted: ok(0.245, c * 0.22, h),
      background: ok(0.155, Math.min(c * 0.17, 0.032), h),
      card: ok(0.205, c * 0.22, h), popover: ok(0.205, c * 0.22, h),
      sidebar: ok(0.19, c * 0.22, h),
    };
  }
  const leadLight = id === "graphite" ? 0.4 : id === "neutral" ? 0.5 : 0.46;
  const primary = ok(leadLight, c, h);
  const fg = ok(0.99, Math.min(c, 0.005), h);
  return {
    primary, primaryForeground: fg, ring: primary,
    sidebarPrimary: primary, sidebarPrimaryForeground: fg, sidebarRing: primary,
    accent: ok(0.91, c * 0.33, h), sidebarAccent: ok(0.91, c * 0.33, h),
    secondary: ok(0.92, c * 0.25, h),
  };
}

function applyOverrides<T extends ColorTokens | SidebarTokens>(tokens: T, overrides: Record<string, string>): T {
  return Object.fromEntries(Object.entries(tokens).map(([key, value]) => [key, overrides[key] ?? value])) as T;
}

function accentPalette(id: AccentId) {
  const light = vividOverrides(id, "light");
  const dark = vividOverrides(id, "dark");
  return {
    light: applyOverrides(tintTokens(lightTokens, id), light),
    dark: applyOverrides(tintTokens(darkTokens, id), dark),
    sidebarLight: applyOverrides(tintTokens(sidebarLight, id), light),
    sidebarDark: applyOverrides(tintTokens(sidebarDark, id), dark),
  };
}

const basePalette = accentPalette(DEFAULT_ACCENT_ID);

function toKebab(key: string): string {
  return key.replace(/[A-Z0-9]/g, (m) => `-${m.toLowerCase()}`);
}

function emitCssVars(obj: Record<string, string>): string {
  return Object.entries(obj)
    .map(([k, v]) => `  --${toKebab(k)}: ${v};`)
    .join("\n");
}

const accentCss = ACCENT_OPTIONS
  .filter(({ id }) => id !== DEFAULT_ACCENT_ID)
  .map(({ id }) => {
    const palette = accentPalette(id);
    return `:root[data-accent="${id}"] {
${emitCssVars(palette.light)}
${emitCssVars(palette.sidebarLight)}
}

:root.dark[data-accent="${id}"] {
${emitCssVars(palette.dark)}
${emitCssVars(palette.sidebarDark)}
}`;
  })
  .join("\n\n");

const css = `/* AUTO-GENERATED from packages/shared/src/theme/tokens.ts.
 * Do not edit by hand — run \`npm run theme:generate -w packages/shared\`. */

:root {
${[
  emitCssVars(basePalette.light),
  emitCssVars(chartTokens),
  `  --radius: ${radiusBaseRem}rem;`,
  emitCssVars(basePalette.sidebarLight),
].join("\n")}
}

.dark {
${[emitCssVars(basePalette.dark), emitCssVars(chartTokens), emitCssVars(basePalette.sidebarDark)].join("\n")}
}

${accentCss}
`;

writeFileSync(cssOut, css);
console.log(`wrote ${cssOut}`);

/**
 * Convert an `oklch(...)` (or any CSS color string culori parses) to an sRGB
 * hex string. Out-of-gamut colors are clipped via culori's hex formatter, which
 * matches what every browser does when rendering oklch on an sRGB display.
 *
 * Always emits 8-char `#rrggbbaa` so RN gets a uniform format.
 */
function toRnHex(input: string): string {
  const parsed = parse(input);
  if (!parsed) {
    throw new Error(`could not parse color: ${input}`);
  }
  const hex = formatHex8(parsed);
  if (!hex) {
    throw new Error(`could not format color to hex: ${input}`);
  }
  return hex;
}

function convertTokens(tokens: ColorTokens): ColorTokens {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(tokens)) {
    out[k] = toRnHex(v);
  }
  return out as ColorTokens;
}

const lightRn = convertTokens(basePalette.light);
const darkRn = convertTokens(basePalette.dark);
const accentRn = Object.fromEntries(ACCENT_OPTIONS.map(({ id }) => {
  const palette = accentPalette(id);
  return [id, { light: convertTokens(palette.light), dark: convertTokens(palette.dark) }];
}));
const swatchesRn = Object.fromEntries(
  ACCENT_OPTIONS.map(({ id, swatch }) => [id, toRnHex(swatch)]),
);

function emitTokenObject(name: string, tokens: ColorTokens): string {
  const lines = Object.entries(tokens).map(([k, v]) => `  ${k}: "${v}",`);
  return `export const ${name}: ColorTokens = {\n${lines.join("\n")}\n};`;
}

const rn = `/* AUTO-GENERATED from packages/shared/src/theme/tokens.ts.
 * Do not edit by hand — run \`npm run theme:generate -w packages/shared\`. */

import type { AccentId, ColorTokens } from "./theme/tokens";

${emitTokenObject("lightTokensRgb", lightRn)}

${emitTokenObject("darkTokensRgb", darkRn)}

export const accentPalettesRgb: Record<AccentId, { light: ColorTokens; dark: ColorTokens }> = ${JSON.stringify(accentRn, null, 2)};

export const accentSwatchesRgb: Record<AccentId, string> = ${JSON.stringify(swatchesRn, null, 2)};
`;

writeFileSync(rnOut, rn);
console.log(`wrote ${rnOut}`);

const backgroundsOut = resolve(__dirname, "../src/theme.backgrounds.ts");
const backgrounds = Object.fromEntries(ACCENT_OPTIONS.map(({ id }) => [id, {
  light: accentRn[id].light.background.slice(0, 7),
  dark: accentRn[id].dark.background.slice(0, 7),
}]));
writeFileSync(backgroundsOut, `/* AUTO-GENERATED from packages/shared/src/theme/tokens.ts.
 * Do not edit by hand — run \`npm run theme:generate -w packages/shared\`. */

import type { AccentId } from "./theme/tokens";

export const accentBackgrounds: Record<AccentId, { light: string; dark: string }> = ${JSON.stringify(backgrounds, null, 2)};
`);
console.log(`wrote ${backgroundsOut}`);
