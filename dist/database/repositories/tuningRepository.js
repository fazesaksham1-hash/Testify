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
var tuningRepository_exports = {};
__export(tuningRepository_exports, {
  clearTuningCache: () => clearTuningCache,
  getTuning: () => getTuning,
  purgeTuning: () => purgeTuning,
  saveTuning: () => saveTuning
});
module.exports = __toCommonJS(tuningRepository_exports);
var import_tuning = require("../models/tuning.schema.js");
var import_readCache = require("../readCache.util.js");
var import_shared = require("@testify/shared");
const cache = new import_readCache.ReadCache();
const FIELDS = "payRate startingWallet robbing xpRate xpCooldownSeconds";
async function getTuning(guildId) {
  return cache.read(
    guildId,
    async () => (0, import_shared.tuningOf)(await import_tuning.TuningConfig.findOne({ guildId }).select(FIELDS).lean().exec())
  );
}
async function saveTuning(guildId, changes, updatedBy) {
  const set = Object.fromEntries(Object.entries(changes).filter(([, value]) => value !== void 0));
  try {
    await import_tuning.TuningConfig.updateOne(
      { guildId },
      { $set: { ...set, updatedBy } },
      { upsert: true, setDefaultsOnInsert: true }
    ).exec();
  } finally {
    cache.forget(guildId);
  }
  return getTuning(guildId);
}
async function purgeTuning(guildId) {
  await import_tuning.TuningConfig.deleteMany({ guildId }).exec();
  cache.forget(guildId);
}
function clearTuningCache() {
  cache.clear();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  clearTuningCache,
  getTuning,
  purgeTuning,
  saveTuning
});
//# sourceMappingURL=tuningRepository.js.map