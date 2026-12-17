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
var language_exports = {};
__export(language_exports, {
  allOf: () => allOf,
  durationIn: () => durationIn,
  eitherOf: () => eitherOf,
  languageOf: () => languageOf,
  permissionList: () => permissionList,
  permissionName: () => permissionName,
  readerLanguage: () => readerLanguage,
  say: () => say
});
module.exports = __toCommonJS(language_exports);
var import_constants = require("../config/constants.js");
var import_languages = require("../config/languages.js");
var import_permissionNames = require("../config/permissionNames.js");
var import_replies = require("../config/replies.js");
var import_format = require("../lib/format/format.util.js");
function languageOf(locale) {
  const base = (locale ?? "").split("-")[0]?.toLowerCase() ?? "";
  return import_languages.BOT_LANGUAGES.includes(base) ? base : "en";
}
function readerLanguage(input) {
  return languageOf(input.locale ?? input.guild?.preferredLocale);
}
function say(language, key, values = {}) {
  return import_replies.REPLIES[language][key].replace(/\{(\w+)\}/g, (whole, name) => values[name] ?? whole);
}
function localeOf(language) {
  return language === "en" ? "en-GB" : language;
}
function eitherOf(language, items) {
  return new Intl.ListFormat(localeOf(language), { type: "disjunction" }).format(items);
}
function allOf(language, items) {
  return new Intl.ListFormat(localeOf(language), { type: "conjunction" }).format(items);
}
function permissionName(language, flag) {
  const current = flag === "ManageEmojisAndStickers" ? "ManageGuildExpressions" : flag;
  if (language === "en") return (0, import_format.humanisePermission)(current);
  return import_permissionNames.PERMISSION_NAMES[language][current] ?? (0, import_format.humanisePermission)(current);
}
function permissionList(language, flags) {
  return allOf(language, [...new Set(flags.map((flag) => `\`${permissionName(language, flag)}\``))]);
}
const UNITS = [
  ["day", import_constants.DAY_MS],
  ["hour", import_constants.HOUR_MS],
  ["minute", import_constants.MINUTE_MS],
  ["second", import_constants.SECOND_MS]
];
function durationIn(language, ms) {
  let left = Math.max(1, Math.ceil(ms / import_constants.SECOND_MS)) * import_constants.SECOND_MS;
  const parts = [];
  for (const [unit, size] of UNITS) {
    const count = Math.floor(left / size);
    if (count === 0) continue;
    left -= count * size;
    parts.push(new Intl.NumberFormat(localeOf(language), { style: "unit", unit, unitDisplay: "long" }).format(count));
    if (parts.length === 2) break;
  }
  return new Intl.ListFormat(localeOf(language), { type: "unit", style: "long" }).format(parts);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  allOf,
  durationIn,
  eitherOf,
  languageOf,
  permissionList,
  permissionName,
  readerLanguage,
  say
});
//# sourceMappingURL=language.js.map