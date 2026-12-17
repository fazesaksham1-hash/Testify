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
var botStatsRepository_exports = {};
__export(botStatsRepository_exports, {
  getFixedStats: () => getFixedStats,
  listFixedStats: () => listFixedStats,
  purgeFixedStats: () => purgeFixedStats,
  removeFixedStats: () => removeFixedStats,
  setFixedStats: () => setFixedStats
});
module.exports = __toCommonJS(botStatsRepository_exports);
var import_botStats = require("../models/botStats.schema.js");
const UPSERT = {
  upsert: true,
  returnDocument: "after",
  lean: true,
  setDefaultsOnInsert: true
};
async function getFixedStats(guildId) {
  return import_botStats.FixedStats.findOne({ guildId }).lean().exec();
}
async function listFixedStats() {
  return import_botStats.FixedStats.find().lean().exec();
}
async function setFixedStats(guildId, channelId, messageId, userId) {
  return import_botStats.FixedStats.findOneAndUpdate(
    { guildId },
    { $set: { channelId, messageId, userId } },
    UPSERT
  ).exec();
}
async function removeFixedStats(guildId) {
  return (await import_botStats.FixedStats.deleteOne({ guildId }).exec()).deletedCount > 0;
}
async function purgeFixedStats(guildId) {
  await import_botStats.FixedStats.deleteMany({ guildId }).exec();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  getFixedStats,
  listFixedStats,
  purgeFixedStats,
  removeFixedStats,
  setFixedStats
});
//# sourceMappingURL=botStatsRepository.js.map