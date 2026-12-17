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
var theme_exports = {};
__export(theme_exports, {
  categoryColour: () => categoryColour,
  theme: () => theme
});
module.exports = __toCommonJS(theme_exports);
var import_categories = require("./categories.js");
const theme = {
  /** The only place a colour is written. Everything else names one of these. */
  colours: {
    default: "Blurple",
    error: "Red",
    success: "Green",
    warning: "Yellow",
    info: "Blue",
    audit: "DarkPurple",
    /** A moderator acted, rather than something merely changing. */
    severe: "DarkRed",
    /** Something left or ran out, which is neither a success nor a failure. */
    notice: "Orange"
  },
  /** Plain Unicode only. */
  emoji: {
    error: "\u274C",
    success: "\u2705",
    warning: "\u26A0\uFE0F",
    info: "\u2139\uFE0F",
    arrow: "\u279C",
    auditLog: "\u{1F4CB}",
    coin: "\u{1FA99}",
    bank: "\u{1F3E6}",
    wallet: "\u{1F45B}",
    confetti: "\u{1F389}",
    counting: "\u{1F522}",
    moderation: "\u{1F6E1}\uFE0F",
    verify: "\u{1F513}",
    first: "\u23EE\uFE0F",
    previous: "\u25C0\uFE0F",
    next: "\u25B6\uFE0F",
    last: "\u23ED\uFE0F",
    tick: "\u2714\uFE0F",
    maintenance: "\u{1F6E0}\uFE0F"
  }
};
function categoryColour(category) {
  return import_categories.CATEGORIES[category].colour;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  categoryColour,
  theme
});
//# sourceMappingURL=theme.js.map