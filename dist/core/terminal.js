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
var terminal_exports = {};
__export(terminal_exports, {
  badge: () => badge,
  box: () => box,
  colourEnabled: () => colourEnabled,
  painter: () => painter,
  stepLine: () => stepLine,
  visibleWidth: () => visibleWidth
});
module.exports = __toCommonJS(terminal_exports);
function colourEnabled(stream = process.stdout, env = process.env) {
  if (env.NO_COLOR !== void 0 && env.NO_COLOR !== "") return false;
  if (env.FORCE_COLOR !== void 0) return env.FORCE_COLOR !== "0" && env.FORCE_COLOR !== "false";
  if (env.TERM === "dumb") return false;
  return stream.isTTY === true;
}
const CODES = {
  bold: [1, 22],
  dim: [2, 22],
  italic: [3, 23],
  underline: [4, 24],
  red: [31, 39],
  green: [32, 39],
  yellow: [33, 39],
  blue: [34, 39],
  magenta: [35, 39],
  cyan: [36, 39],
  grey: [90, 39],
  pink: ["38;5;213", 39],
  orange: ["38;5;214", 39],
  onRed: [41, 49],
  onGreen: [42, 49],
  onYellow: [43, 49],
  onBlue: [44, 49],
  onMagenta: [45, 49]
};
function painter(enabled = colourEnabled()) {
  return Object.fromEntries(
    Object.entries(CODES).map(([name, [open, close]]) => [
      name,
      (text) => enabled ? `\x1B[${String(open)}m${text}\x1B[${String(close)}m` : text
    ])
  );
}
const ANSI = /\u001b\[[0-9;]*m/g;
const WIDE = new RegExp("\\p{Emoji_Presentation}", "u");
const ZERO_WIDTH = new RegExp("^(?:\\p{M}|\\u200d)$", "u");
function visibleWidth(text) {
  let width = 0;
  for (const character of text.replace(ANSI, "")) {
    if (ZERO_WIDTH.test(character)) continue;
    width += WIDE.test(character) ? 2 : 1;
  }
  return width;
}
const TONE_STYLE = { info: "cyan", success: "green", warning: "yellow", error: "red" };
const TONE_BADGE = { info: "onBlue", success: "onGreen", warning: "onYellow", error: "onRed" };
function box(title, body, tone, paint = painter()) {
  const border = paint[TONE_STYLE[tone]];
  const width = Math.max(visibleWidth(title) + 4, ...body.map(visibleWidth)) + 2;
  const rest = "\u2500".repeat(Math.max(0, width - visibleWidth(title) - 3));
  const top = title === "" ? border(`\u256D${"\u2500".repeat(width)}\u256E`) : `${border("\u256D\u2500 ")}${paint.bold(border(title))}${border(` ${rest}\u256E`)}`;
  return [
    top,
    border(`\u2502${" ".repeat(width)}\u2502`),
    ...body.map((line) => `${border("\u2502")} ${line}${" ".repeat(width - visibleWidth(line) - 1)}${border("\u2502")}`),
    border(`\u2502${" ".repeat(width)}\u2502`),
    border(`\u2570${"\u2500".repeat(width)}\u256F`)
  ];
}
function badge(label, tone, paint = painter()) {
  return paint.bold(paint[TONE_BADGE[tone]](` ${label} `));
}
const STEP_GLYPH = {
  done: ["\u2714", "green"],
  working: ["\u25CC", "cyan"],
  skipped: ["\u25CB", "grey"],
  warning: ["\u25B2", "yellow"],
  failed: ["\u2716", "red"]
};
function stepLine(state, label, detail, ms, paint = painter()) {
  const [glyph, style] = STEP_GLYPH[state];
  const timing = ms === void 0 ? "" : paint.dim(` ${formatMs(ms)}`);
  return `  ${paint[style](glyph)} ${paint.bold(label.padEnd(12))}${detail}${timing}`;
}
function formatMs(ms) {
  return ms < 1e3 ? `${String(Math.round(ms))}ms` : `${(ms / 1e3).toFixed(1)}s`;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  badge,
  box,
  colourEnabled,
  painter,
  stepLine,
  visibleWidth
});
//# sourceMappingURL=terminal.js.map