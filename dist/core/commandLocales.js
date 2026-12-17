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
var commandLocales_exports = {};
__export(commandLocales_exports, {
  commandStrings: () => commandStrings,
  localiserFor: () => localiserFor,
  menuStrings: () => menuStrings,
  readCommandTranslations: () => readCommandTranslations
});
module.exports = __toCommonJS(commandLocales_exports);
var import_node_fs = require("node:fs");
var import_languages = require("../config/languages.js");
var import_command = require("./command.js");
var import_contextMenu = require("./contextMenu.js");
var import_paths = require("./paths.js");
function commandStrings(command) {
  if (command.ownerOnly === true) return [];
  const options = (sub, list = []) => list.map((option) => ({ key: (0, import_command.stringKey)(command.name, sub, option.name), text: option.description }));
  return [
    { key: command.name, text: command.description },
    ...options(void 0, command.options),
    ...(0, import_command.subcommandsOf)(command).flatMap((sub) => [
      { key: (0, import_command.stringKey)(command.name, sub.name), text: sub.description },
      ...options(sub.name, sub.options)
    ])
  ];
}
function menuStrings(menu) {
  return [{ key: (0, import_contextMenu.menuKey)(menu), text: menu.name }];
}
function readCommandTranslations() {
  const found = {};
  for (const language of Object.keys(import_languages.DISCORD_LOCALES)) {
    const file = (0, import_paths.assetPath)("locales", "commands", `${language}.json`);
    if ((0, import_node_fs.existsSync)(file)) found[language] = JSON.parse((0, import_node_fs.readFileSync)(file, "utf8"));
  }
  return found;
}
function localiserFor(translations) {
  return (key) => {
    const entries = Object.keys(import_languages.DISCORD_LOCALES).flatMap((language) => {
      const text = translations[language]?.[key];
      return typeof text === "string" && text !== "" ? import_languages.DISCORD_LOCALES[language].map((locale) => [locale, text]) : [];
    });
    return entries.length === 0 ? void 0 : Object.fromEntries(entries);
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  commandStrings,
  localiserFor,
  menuStrings,
  readCommandTranslations
});
//# sourceMappingURL=commandLocales.js.map