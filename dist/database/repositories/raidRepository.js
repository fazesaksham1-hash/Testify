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
var raidRepository_exports = {};
__export(raidRepository_exports, {
  clearRaidCache: () => clearRaidCache,
  getRaidSettings: () => getRaidSettings,
  purgeRaidSettings: () => purgeRaidSettings,
  saveRaidSettings: () => saveRaidSettings
});
module.exports = __toCommonJS(raidRepository_exports);
var import_raid = require("../models/raid.schema.js");
var import_readCache = require("../readCache.util.js");
const FIELDS = "enabled alertChannelId pingRoleId minAccountAgeMinutes minAccountAgeDays spikeJoins spikeMinutes";
const cache = new import_readCache.ReadCache();
async function getRaidSettings(guildId) {
  return cache.read(
    guildId,
    () => import_raid.RaidSettingsConfig.findOne({ guildId }).select(FIELDS).lean().exec()
  );
}
async function saveRaidSettings(guildId, changes, updatedBy) {
  const retire = changes.minAccountAgeMinutes === void 0 ? {} : { $unset: { minAccountAgeDays: "" } };
  try {
    return await import_raid.RaidSettingsConfig.findOneAndUpdate(
      { guildId },
      { $set: { ...changes, updatedBy }, ...retire },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true, runValidators: true }
    ).select(FIELDS).lean().exec();
  } finally {
    cache.forget(guildId);
  }
}
async function purgeRaidSettings(guildId) {
  await import_raid.RaidSettingsConfig.deleteMany({ guildId }).exec();
  cache.forget(guildId);
}
function clearRaidCache() {
  cache.clear();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  clearRaidCache,
  getRaidSettings,
  purgeRaidSettings,
  saveRaidSettings
});
//# sourceMappingURL=raidRepository.js.map