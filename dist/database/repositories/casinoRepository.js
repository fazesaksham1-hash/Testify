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
var casinoRepository_exports = {};
__export(casinoRepository_exports, {
  advanceHand: () => advanceHand,
  attachHandMessage: () => attachHandMessage,
  claimHand: () => claimHand,
  expiredHands: () => expiredHands,
  findHand: () => findHand,
  getCasinoSettings: () => getCasinoSettings,
  openHand: () => openHand,
  purgeCasino: () => purgeCasino,
  saveCasinoSettings: () => saveCasinoSettings
});
module.exports = __toCommonJS(casinoRepository_exports);
var import_duplicateKey = require("../duplicateKey.util.js");
var import_casinoHand = require("../models/casinoHand.schema.js");
var import_casinoSettings = require("../models/casinoSettings.schema.js");
var import_readCache = require("../readCache.util.js");
const cache = new import_readCache.ReadCache();
async function getCasinoSettings(guildId) {
  return cache.read(
    guildId,
    () => import_casinoSettings.CasinoSettingsConfig.findOne({ guildId }).select("enabled disabledGames minBet maxBet").lean().exec()
  );
}
async function saveCasinoSettings(guildId, fields, updatedBy) {
  try {
    await import_casinoSettings.CasinoSettingsConfig.findOneAndUpdate(
      { guildId },
      { $set: { ...fields, updatedBy } },
      { upsert: true, returnDocument: "after", lean: true, setDefaultsOnInsert: true }
    ).exec();
  } finally {
    cache.forget(guildId);
  }
}
async function openHand(hand) {
  try {
    const created = await import_casinoHand.CasinoHand.create({ ...hand, version: 0 });
    return created.toObject();
  } catch (error) {
    if ((0, import_duplicateKey.isDuplicateKey)(error)) return null;
    throw error;
  }
}
async function findHand(guildId, userId, game) {
  return import_casinoHand.CasinoHand.findOne({ guildId, userId, game }).lean().exec();
}
async function advanceHand(hand, changes) {
  const result = await import_casinoHand.CasinoHand.updateOne(
    { _id: hand._id, version: hand.version },
    { $set: changes, $inc: { version: 1 } }
  ).exec();
  return result.modifiedCount === 1;
}
async function claimHand(hand) {
  return import_casinoHand.CasinoHand.findOneAndDelete({ _id: hand._id, version: hand.version }).lean().exec();
}
async function attachHandMessage(hand, channelId, messageId) {
  await import_casinoHand.CasinoHand.updateOne({ _id: hand._id }, { $set: { channelId, messageId } }).exec();
}
async function expiredHands(now, limit) {
  return import_casinoHand.CasinoHand.find({ expiresAt: { $lte: now } }).sort({ expiresAt: 1 }).limit(limit).lean().exec();
}
async function purgeCasino(guildId) {
  await Promise.all([import_casinoSettings.CasinoSettingsConfig.deleteMany({ guildId }).exec(), import_casinoHand.CasinoHand.deleteMany({ guildId }).exec()]);
  cache.forget(guildId);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  advanceHand,
  attachHandMessage,
  claimHand,
  expiredHands,
  findHand,
  getCasinoSettings,
  openHand,
  purgeCasino,
  saveCasinoSettings
});
//# sourceMappingURL=casinoRepository.js.map