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
var starboardRepository_exports = {};
__export(starboardRepository_exports, {
  claimStarPost: () => claimStarPost,
  countStarPosts: () => countStarPosts,
  deleteStarPost: () => deleteStarPost,
  findStarPost: () => findStarPost,
  findStarPostByBoardMessage: () => findStarPostByBoardMessage,
  getStarboardSettings: () => getStarboardSettings,
  markStarPostRemoved: () => markStarPostRemoved,
  purgeStarboard: () => purgeStarboard,
  recordStars: () => recordStars,
  releaseStaleClaim: () => releaseStaleClaim,
  saveStarboardSettings: () => saveStarboardSettings,
  setBoardMessage: () => setBoardMessage
});
module.exports = __toCommonJS(starboardRepository_exports);
var import_duplicateKey = require("../duplicateKey.util.js");
var import_starboard = require("../models/starboard.schema.js");
const SETTINGS_FIELDS = "enabled channelId threshold selfStar";
function toPost(row) {
  return {
    guildId: row.guildId,
    messageId: row.messageId,
    channelId: row.channelId,
    authorId: row.authorId,
    boardChannelId: row.boardChannelId ?? null,
    boardMessageId: row.boardMessageId ?? null,
    stars: row.stars,
    removed: row.removed
  };
}
async function getStarboardSettings(guildId) {
  return import_starboard.StarboardSettingsConfig.findOne({ guildId }).select(SETTINGS_FIELDS).lean().exec();
}
async function saveStarboardSettings(guildId, changes, updatedBy) {
  return import_starboard.StarboardSettingsConfig.findOneAndUpdate(
    { guildId },
    { $set: { ...changes, updatedBy } },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  ).select(SETTINGS_FIELDS).lean().exec();
}
async function findStarPost(guildId, messageId) {
  const row = await import_starboard.StarPost.findOne({ guildId, messageId }).lean().exec();
  return row === null ? null : toPost(row);
}
async function findStarPostByBoardMessage(guildId, boardMessageId) {
  const row = await import_starboard.StarPost.findOne({ guildId, boardMessageId }).lean().exec();
  return row === null ? null : toPost(row);
}
async function claimStarPost(fields) {
  try {
    const doc = await import_starboard.StarPost.create({ ...fields, boardChannelId: null, boardMessageId: null, removed: false });
    return { post: toPost(doc.toObject()), created: true };
  } catch (error) {
    if (!(0, import_duplicateKey.isDuplicateKey)(error)) throw error;
    const existing = await findStarPost(fields.guildId, fields.messageId);
    if (existing === null) throw error;
    return { post: existing, created: false };
  }
}
async function releaseStaleClaim(guildId, messageId, before) {
  const result = await import_starboard.StarPost.deleteOne({
    guildId,
    messageId,
    boardMessageId: null,
    removed: false,
    createdAt: { $lt: before }
  }).exec();
  return result.deletedCount === 1;
}
async function recordStars(guildId, messageId, stars) {
  const row = await import_starboard.StarPost.findOneAndUpdate({ guildId, messageId }, { $set: { stars } }, { returnDocument: "after" }).lean().exec();
  return row === null ? null : toPost(row);
}
async function setBoardMessage(guildId, messageId, board) {
  await import_starboard.StarPost.updateOne(
    { guildId, messageId },
    { $set: { boardChannelId: board.channelId, boardMessageId: board.messageId } }
  ).exec();
}
async function markStarPostRemoved(guildId, messageId) {
  await import_starboard.StarPost.updateOne(
    { guildId, messageId },
    { $set: { removed: true, boardChannelId: null, boardMessageId: null } }
  ).exec();
}
async function deleteStarPost(guildId, messageId) {
  const row = await import_starboard.StarPost.findOneAndDelete({ guildId, messageId }).lean().exec();
  return row === null ? null : toPost(row);
}
async function countStarPosts(guildId) {
  return import_starboard.StarPost.countDocuments({ guildId, removed: false, boardMessageId: { $ne: null } }).exec();
}
async function purgeStarboard(guildId) {
  await Promise.all([import_starboard.StarPost.deleteMany({ guildId }).exec(), import_starboard.StarboardSettingsConfig.deleteMany({ guildId }).exec()]);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  claimStarPost,
  countStarPosts,
  deleteStarPost,
  findStarPost,
  findStarPostByBoardMessage,
  getStarboardSettings,
  markStarPostRemoved,
  purgeStarboard,
  recordStars,
  releaseStaleClaim,
  saveStarboardSettings,
  setBoardMessage
});
//# sourceMappingURL=starboardRepository.js.map