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
var stickyRepository_exports = {};
__export(stickyRepository_exports, {
  bumpSticky: () => bumpSticky,
  listSticky: () => listSticky,
  purgeSticky: () => purgeSticky,
  removeSticky: () => removeSticky,
  setSticky: () => setSticky,
  setStickyMessageId: () => setStickyMessageId
});
module.exports = __toCommonJS(stickyRepository_exports);
var import_sticky = require("../models/sticky.schema.js");
const UPSERT = {
  upsert: true,
  returnDocument: "after",
  lean: true,
  setDefaultsOnInsert: true
};
async function listSticky(guildId) {
  return import_sticky.Sticky.find({ guildId }).lean().exec();
}
async function setSticky(guildId, channelId, message, cap) {
  return import_sticky.Sticky.findOneAndUpdate(
    { guildId, channelId },
    { $set: { message, cap }, $setOnInsert: { count: 0, lastMessageId: null } },
    UPSERT
  ).exec();
}
async function removeSticky(guildId, channelId) {
  return (await import_sticky.Sticky.deleteOne({ guildId, channelId }).exec()).deletedCount > 0;
}
async function bumpSticky(guildId, channelId) {
  const record = await import_sticky.Sticky.findOneAndUpdate(
    { guildId, channelId },
    { $inc: { count: 1 } },
    { returnDocument: "after", lean: true }
  ).lean().exec();
  if (!record || record.count < record.cap) return null;
  return import_sticky.Sticky.findOneAndUpdate(
    { guildId, channelId, count: { $gte: record.cap } },
    { $set: { count: 0 } },
    { returnDocument: "after", lean: true }
  ).lean().exec();
}
async function setStickyMessageId(guildId, channelId, messageId) {
  await import_sticky.Sticky.updateOne({ guildId, channelId }, { $set: { lastMessageId: messageId } }).exec();
}
async function purgeSticky(guildId) {
  await import_sticky.Sticky.deleteMany({ guildId }).exec();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  bumpSticky,
  listSticky,
  purgeSticky,
  removeSticky,
  setSticky,
  setStickyMessageId
});
//# sourceMappingURL=stickyRepository.js.map