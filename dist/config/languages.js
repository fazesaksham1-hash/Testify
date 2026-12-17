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
var languages_exports = {};
__export(languages_exports, {
  BOT_LANGUAGES: () => BOT_LANGUAGES,
  DISCORD_LOCALES: () => DISCORD_LOCALES
});
module.exports = __toCommonJS(languages_exports);
const BOT_LANGUAGES = ["en", "de", "es", "fr", "it", "ru", "nl", "ja"];
const DISCORD_LOCALES = {
  de: ["de"],
  es: ["es-ES", "es-419"],
  fr: ["fr"],
  it: ["it"],
  ru: ["ru"],
  nl: ["nl"],
  ja: ["ja"]
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  BOT_LANGUAGES,
  DISCORD_LOCALES
});
//# sourceMappingURL=languages.js.map