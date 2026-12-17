"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var text_util_exports = {};
__export(text_util_exports, {
  COVERAGE_KEPT: () => COVERAGE_KEPT,
  DISPLAY: () => DISPLAY,
  SANS: () => SANS,
  clusters: () => clusters,
  drawText: () => drawText,
  fontCovers: () => fontCovers,
  measureText: () => measureText,
  textRuns: () => textRuns,
  wrapLines: () => wrapLines
});
module.exports = __toCommonJS(text_util_exports);
var import_node_fs = require("node:fs");
var import_canvas = require("@napi-rs/canvas");
var import_paths = require("../../core/paths.js");
const SANS = "Card Sans";
const DISPLAY = "Card Display";
const BUNDLED = {
  [SANS]: [SANS, `${SANS} Ext`, `${SANS} Cyrillic`],
  [DISPLAY]: [DISPLAY, `${DISPLAY} Ext`, SANS, `${SANS} Ext`, `${SANS} Cyrillic`]
};
const FILE_FAMILIES = [
  [/^inter-latin-\d+/, SANS],
  [/^inter-latin-ext-\d+/, `${SANS} Ext`],
  [/^inter-cyrillic-\d+/, `${SANS} Cyrillic`],
  [/^space-grotesk-latin-\d+/, DISPLAY],
  [/^space-grotesk-latin-ext-\d+/, `${DISPLAY} Ext`]
];
const EMOJI_FONTS = ["Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", "Twemoji Mozilla"];
const SYSTEM_FONTS = [
  "Segoe UI",
  "Segoe UI Symbol",
  "Yu Gothic UI",
  "Meiryo",
  "Malgun Gothic",
  "Microsoft YaHei",
  "Nirmala UI",
  "Hiragino Sans",
  "PingFang SC",
  "Apple SD Gothic Neo",
  "Noto Sans",
  "Noto Sans CJK JP",
  "Noto Sans JP",
  "IPAGothic",
  "WenQuanYi Zen Hei",
  "DejaVu Sans",
  "FreeSans",
  "Arial Unicode MS",
  "Unifont"
];
let registered = false;
let installed = null;
function registerCardFonts(directory = (0, import_paths.assetPath)("fonts")) {
  if (registered) return;
  registered = true;
  let files;
  try {
    files = (0, import_node_fs.readdirSync)(directory).filter((file) => file.endsWith(".woff2"));
  } catch {
    return;
  }
  for (const file of files) {
    const match = FILE_FAMILIES.filter(([pattern]) => pattern.test(file)).sort(
      (a, b) => b[0].source.length - a[0].source.length
    )[0];
    if (match !== void 0) import_canvas.GlobalFonts.registerFromPath(`${directory}/${file}`, match[1]);
  }
}
function systemFonts() {
  installed ??= {
    emoji: EMOJI_FONTS.filter((family) => import_canvas.GlobalFonts.has(family)),
    other: SYSTEM_FONTS.filter((family) => import_canvas.GlobalFonts.has(family))
  };
  return installed;
}
function clusters(text) {
  return [...new Intl.Segmenter(void 0, { granularity: "grapheme" }).segment(text)].map((part) => part.segment);
}
function shapes(point) {
  const code = point.codePointAt(0) ?? 0;
  return code === 8205 || code === 65038 || code === 65039 || code >= 917536 && code <= 917631;
}
const EMOJI = new RegExp("\\p{Extended_Pictographic}|\\p{Regional_Indicator}|\\u20e3|\\ufe0f", "u");
function fontString(family, size, weight) {
  return `${weight} ${size}px "${family}"`;
}
const COVERAGE_KEPT = 5e4;
const coverage = /* @__PURE__ */ new Map();
const missingGlyph = /* @__PURE__ */ new Map();
function signature(ctx, text) {
  const metrics = ctx.measureText(text);
  return [
    metrics.width,
    metrics.actualBoundingBoxLeft,
    metrics.actualBoundingBoxRight,
    metrics.actualBoundingBoxAscent,
    metrics.actualBoundingBoxDescent
  ].map((value) => value.toFixed(2)).join(",");
}
function fontCovers(ctx, family, cluster) {
  const key = `${family}\0${cluster}`;
  const known = coverage.get(key);
  if (known !== void 0) return known;
  ctx.save();
  ctx.font = fontString(family, 48, 500);
  let missing = missingGlyph.get(family);
  if (missing === void 0) {
    missing = signature(ctx, "\uFFFF");
    missingGlyph.set(family, missing);
  }
  const found = [...cluster].filter((point) => !shapes(point)).every((point) => signature(ctx, point) !== missing);
  ctx.restore();
  if (coverage.size >= COVERAGE_KEPT) coverage.clear();
  coverage.set(key, found);
  return found;
}
function textRuns(text, family, covers, system) {
  const runs = [];
  for (const cluster of clusters(text)) {
    const chain = EMOJI.test(cluster) ? [...system.emoji, ...BUNDLED[family], ...system.other] : [...BUNDLED[family], ...system.other, ...system.emoji];
    const chosen = chain.find((candidate) => covers(candidate, cluster)) ?? family;
    const last = runs.at(-1);
    if (last?.family === chosen) last.text += cluster;
    else runs.push({ text: cluster, family: chosen });
  }
  return runs;
}
function layout(ctx, text, style, size) {
  registerCardFonts();
  const weight = style.weight ?? 500;
  const runs = textRuns(
    text,
    style.family ?? SANS,
    (family, cluster) => fontCovers(ctx, family, cluster),
    systemFonts()
  );
  return runs.map((run) => {
    ctx.font = fontString(run.family, size, weight);
    return { ...run, width: ctx.measureText(run.text).width };
  });
}
function totalWidth(runs) {
  return runs.reduce((sum, run) => sum + run.width, 0);
}
function measureText(ctx, text, style) {
  ctx.save();
  const width = totalWidth(layout(ctx, text, style, style.size));
  ctx.restore();
  return width;
}
function ellipsize(ctx, text, style, size, maxWidth) {
  const parts = clusters(text);
  for (let keep = parts.length; keep > 0; keep -= 1) {
    const candidate = `${parts.slice(0, keep).join("").trimEnd()}\u2026`;
    if (totalWidth(layout(ctx, candidate, style, size)) <= maxWidth) return candidate;
  }
  return "\u2026";
}
function wrapLines(ctx, text, style, maxWidth, maxLines = Number.POSITIVE_INFINITY) {
  const words = text.split(/\s+/).filter((word) => word !== "");
  const lines = [];
  let current = "";
  for (const word of words) {
    const candidate = current === "" ? word : `${current} ${word}`;
    if (current === "" || measureText(ctx, candidate, style) <= maxWidth) {
      current = candidate;
      continue;
    }
    lines.push(current);
    current = word;
    if (lines.length === maxLines) break;
  }
  if (lines.length < maxLines && current !== "") lines.push(current);
  const clipped = lines.join(" ").length < words.join(" ").length;
  const last = lines.length - 1;
  if (last >= 0 && (clipped || measureText(ctx, lines[last], style) > maxWidth)) {
    const shown = clipped ? `${lines[last]}\u2026` : lines[last];
    lines[last] = measureText(ctx, shown, style) <= maxWidth ? shown : ellipsize(ctx, lines[last], style, style.size, maxWidth);
  }
  return lines;
}
function drawText(ctx, text, x, y, options) {
  ctx.save();
  const weight = options.weight ?? 500;
  let size = options.size;
  let runs = layout(ctx, text, options, size);
  if (options.maxWidth !== void 0) {
    const floor = options.minSize ?? size;
    while (totalWidth(runs) > options.maxWidth && size > floor) {
      size -= 1;
      runs = layout(ctx, text, options, size);
    }
    if (totalWidth(runs) > options.maxWidth) {
      runs = layout(ctx, ellipsize(ctx, text, options, size, options.maxWidth), options, size);
    }
  }
  const width = totalWidth(runs);
  let cursor = options.align === "right" ? x - width : options.align === "center" ? x - width / 2 : x;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = options.colour;
  for (const run of runs) {
    ctx.font = fontString(run.family, size, weight);
    if (options.outline !== void 0) {
      ctx.lineJoin = "round";
      ctx.lineWidth = options.outline.width;
      ctx.strokeStyle = options.outline.colour;
      ctx.strokeText(run.text, cursor, y);
    }
    ctx.fillText(run.text, cursor, y);
    cursor += run.width;
  }
  ctx.restore();
  return width;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  COVERAGE_KEPT,
  DISPLAY,
  SANS,
  clusters,
  drawText,
  fontCovers,
  measureText,
  textRuns,
  wrapLines
});
//# sourceMappingURL=text.util.js.map