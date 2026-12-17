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
var musicSettingsRepository_exports = {};
__export(musicSettingsRepository_exports, {
  getMusicSettings: () => getMusicSettings,
  purgeMusicSettings: () => purgeMusicSettings,
  saveMusicSettings: () => saveMusicSettings
});
module.exports = __toCommonJS(musicSettingsRepository_exports);
var import_musicSettings = require("../models/musicSettings.schema.js");
var import_readCache = require("../readCache.util.js");
const cache = new import_readCache.ReadCache();
async function getMusicSettings(guildId) {
  return cache.read(
    guildId,
    () => import_musicSettings.MusicSettingsConfig.findOne({ guildId }).select("enabled djRoleIds").lean().exec()
  );
}
async function saveMusicSettings(guildId, changes, updatedBy) {
  try {
    await import_musicSettings.MusicSettingsConfig.findOneAndUpdate(
      { guildId },
      { $set: { ...changes, updatedBy } },
      { upsert: true, returnDocument: "after", lean: true, setDefaultsOnInsert: true }
    ).exec();
  } finally {
    cache.forget(guildId);
  }
}
async function purgeMusicSettings(guildId) {
  await import_musicSettings.MusicSettingsConfig.deleteMany({ guildId }).exec();
  cache.forget(guildId);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  getMusicSettings,
  purgeMusicSettings,
  saveMusicSettings
});
//# sourceMappingURL=musicSettingsRepository.js.map