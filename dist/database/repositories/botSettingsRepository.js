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
var botSettingsRepository_exports = {};
__export(botSettingsRepository_exports, {
  getBotSettings: () => getBotSettings,
  saveBotSettings: () => saveBotSettings
});
module.exports = __toCommonJS(botSettingsRepository_exports);
var import_botSettings = require("../models/botSettings.schema.js");
var import_readCache = require("../readCache.util.js");
const SCOPE = "GLOBAL";
const cache = new import_readCache.ReadCache();
async function getBotSettings() {
  return cache.read(
    SCOPE,
    () => import_botSettings.BotSettingsConfig.findOne({ scope: SCOPE }).select("musicSources").lean().exec()
  );
}
async function saveBotSettings(changes, updatedBy) {
  try {
    await import_botSettings.BotSettingsConfig.findOneAndUpdate(
      { scope: SCOPE },
      { $set: { ...changes, updatedBy } },
      { upsert: true, returnDocument: "after", lean: true, setDefaultsOnInsert: true }
    ).exec();
  } finally {
    cache.forget(SCOPE);
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  getBotSettings,
  saveBotSettings
});
//# sourceMappingURL=botSettingsRepository.js.map