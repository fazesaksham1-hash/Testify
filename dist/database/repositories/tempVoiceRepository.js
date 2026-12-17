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
var tempVoiceRepository_exports = {};
__export(tempVoiceRepository_exports, {
  countTempChannels: () => countTempChannels,
  findOwnedTempChannel: () => findOwnedTempChannel,
  findTempChannel: () => findTempChannel,
  forgetTempChannel: () => forgetTempChannel,
  getTempVoiceSettings: () => getTempVoiceSettings,
  listTempChannels: () => listTempChannels,
  purgeTempVoice: () => purgeTempVoice,
  recordTempChannel: () => recordTempChannel,
  saveTempVoiceSettings: () => saveTempVoiceSettings
});
module.exports = __toCommonJS(tempVoiceRepository_exports);
var import_mongoose = require("mongoose");
var import_tempVoice = require("../models/tempVoice.schema.js");
const SETTINGS_FIELDS = "enabled lobbyChannelId categoryId nameTemplate userLimit";
function toChannel(row) {
  return { guildId: row.guildId, channelId: row.channelId, ownerId: row.ownerId };
}
async function getTempVoiceSettings(guildId) {
  return import_tempVoice.TempVoiceSettingsConfig.findOne({ guildId }).select(SETTINGS_FIELDS).lean().exec();
}
async function saveTempVoiceSettings(guildId, changes, updatedBy) {
  return import_tempVoice.TempVoiceSettingsConfig.findOneAndUpdate(
    { guildId },
    { $set: { ...changes, updatedBy } },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  ).select(SETTINGS_FIELDS).lean().exec();
}
async function recordTempChannel(channel) {
  await import_tempVoice.TempChannel.create(channel);
}
async function findTempChannel(guildId, channelId) {
  const row = await import_tempVoice.TempChannel.findOne({ guildId, channelId }).lean().exec();
  return row === null ? null : toChannel(row);
}
async function findOwnedTempChannel(guildId, ownerId) {
  const row = await import_tempVoice.TempChannel.findOne({ guildId, ownerId }).sort({ createdAt: -1 }).lean().exec();
  return row === null ? null : toChannel(row);
}
async function forgetTempChannel(guildId, channelId) {
  const result = await import_tempVoice.TempChannel.deleteOne({ guildId, channelId }).exec();
  return result.deletedCount > 0;
}
async function listTempChannels(limit, after = null) {
  const filter = after !== null && (0, import_mongoose.isValidObjectId)(after) ? { _id: { $gt: after } } : {};
  const rows = await import_tempVoice.TempChannel.find(filter).sort({ _id: 1 }).limit(limit).lean().exec();
  return rows.map((row) => ({ ...toChannel(row), id: row._id.toString() }));
}
async function countTempChannels(guildId) {
  return import_tempVoice.TempChannel.countDocuments({ guildId }).exec();
}
async function purgeTempVoice(guildId) {
  await Promise.all([
    import_tempVoice.TempChannel.deleteMany({ guildId }).exec(),
    import_tempVoice.TempVoiceSettingsConfig.deleteMany({ guildId }).exec()
  ]);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  countTempChannels,
  findOwnedTempChannel,
  findTempChannel,
  forgetTempChannel,
  getTempVoiceSettings,
  listTempChannels,
  purgeTempVoice,
  recordTempChannel,
  saveTempVoiceSettings
});
//# sourceMappingURL=tempVoiceRepository.js.map