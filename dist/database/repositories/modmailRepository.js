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
var modmailRepository_exports = {};
__export(modmailRepository_exports, {
  claimConversation: () => claimConversation,
  clearModmailCache: () => clearModmailCache,
  closeConversation: () => closeConversation,
  conversationByThread: () => conversationByThread,
  countOpenConversations: () => countOpenConversations,
  dropConversation: () => dropConversation,
  getModmailSettings: () => getModmailSettings,
  listOpenConversations: () => listOpenConversations,
  modmailGuildIds: () => modmailGuildIds,
  noteMessage: () => noteMessage,
  openConversationOf: () => openConversationOf,
  purgeModmail: () => purgeModmail,
  saveModmailSettings: () => saveModmailSettings,
  setConversationThread: () => setConversationThread
});
module.exports = __toCommonJS(modmailRepository_exports);
var import_mongoose = require("mongoose");
var import_constants = require("../../config/constants.js");
var import_duplicateKey = require("../duplicateKey.util.js");
var import_modmail = require("../models/modmail.schema.js");
var import_readCache = require("../readCache.util.js");
var import_recordFilter = require("../recordFilter.util.js");
var import_shared = require("@testify/shared");
const SETTINGS = "enabled channelId pingRoleId anonymous";
const cache = new import_readCache.ReadCache();
function toConversation(row) {
  return {
    id: row._id.toString(),
    guildId: row.guildId,
    userId: row.userId,
    username: row.username,
    threadId: row.threadId ?? null,
    status: row.status,
    waiting: row.waiting,
    lastMessageAt: row.lastMessageAt,
    closedAt: row.closedAt ?? null,
    closedBy: row.closedBy ?? null,
    createdAt: row.createdAt
  };
}
async function getModmailSettings(guildId) {
  return cache.read(
    guildId,
    () => import_modmail.ModmailSettingsConfig.findOne({ guildId }).select(SETTINGS).lean().exec()
  );
}
async function saveModmailSettings(guildId, changes, updatedBy) {
  try {
    await import_modmail.ModmailSettingsConfig.updateOne(
      { guildId },
      { $set: { ...changes, updatedBy } },
      { upsert: true, setDefaultsOnInsert: true }
    ).exec();
  } finally {
    cache.forget(guildId);
  }
}
async function modmailGuildIds() {
  const rows = await import_modmail.ModmailSettingsConfig.find({ enabled: true, channelId: { $ne: null } }).select("guildId").lean().exec();
  return rows.map((row) => row.guildId);
}
async function claimConversation(fields) {
  try {
    const doc = await import_modmail.ModmailThread.create({ ...fields, status: "open", waiting: true, lastMessageAt: /* @__PURE__ */ new Date() });
    return toConversation(doc.toObject());
  } catch (error) {
    if ((0, import_duplicateKey.isDuplicateKey)(error)) return null;
    throw error;
  }
}
async function setConversationThread(guildId, conversationId, threadId) {
  const filter = (0, import_recordFilter.recordIn)(guildId, conversationId);
  if (filter !== null) await import_modmail.ModmailThread.updateOne(filter, { $set: { threadId } }).exec();
}
async function dropConversation(guildId, conversationId) {
  const filter = (0, import_recordFilter.recordIn)(guildId, conversationId);
  if (filter !== null) await import_modmail.ModmailThread.deleteOne(filter).exec();
}
async function openConversationOf(userId) {
  const row = await import_modmail.ModmailThread.findOne({ userId, status: "open" }).lean().exec();
  return row === null ? null : toConversation(row);
}
async function conversationByThread(threadId) {
  const row = await import_modmail.ModmailThread.findOne({ threadId, status: "open" }).lean().exec();
  return row === null ? null : toConversation(row);
}
async function noteMessage(conversationId, fromMember) {
  if (!(0, import_mongoose.isValidObjectId)(conversationId)) return;
  await import_modmail.ModmailThread.updateOne(
    { _id: conversationId, status: "open" },
    { $set: { waiting: fromMember, lastMessageAt: /* @__PURE__ */ new Date() } }
  ).exec();
}
async function closeConversation(guildId, conversationId, closedBy, at = /* @__PURE__ */ new Date()) {
  const filter = (0, import_recordFilter.recordIn)(guildId, conversationId);
  if (filter === null) return null;
  const row = await import_modmail.ModmailThread.findOneAndUpdate(
    { ...filter, status: "open" },
    {
      $set: {
        status: "closed",
        waiting: false,
        closedAt: at,
        closedBy,
        expiresAt: new Date(at.getTime() + import_shared.MODMAIL_LIMITS.keepDays * import_constants.DAY_MS)
      }
    },
    { returnDocument: "after" }
  ).lean().exec();
  return row === null ? null : toConversation(row);
}
async function listOpenConversations(guildId, limit) {
  const rows = await import_modmail.ModmailThread.find({ guildId, status: "open", threadId: { $ne: null } }).sort({ waiting: -1, lastMessageAt: -1 }).limit(limit).lean().exec();
  return rows.map(toConversation);
}
async function countOpenConversations(guildId) {
  return import_modmail.ModmailThread.countDocuments({ guildId, status: "open" }).exec();
}
async function purgeModmail(guildId) {
  await Promise.all([
    import_modmail.ModmailThread.deleteMany({ guildId }).exec(),
    import_modmail.ModmailSettingsConfig.deleteMany({ guildId }).exec()
  ]);
  cache.forget(guildId);
}
function clearModmailCache() {
  cache.clear();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  claimConversation,
  clearModmailCache,
  closeConversation,
  conversationByThread,
  countOpenConversations,
  dropConversation,
  getModmailSettings,
  listOpenConversations,
  modmailGuildIds,
  noteMessage,
  openConversationOf,
  purgeModmail,
  saveModmailSettings,
  setConversationThread
});
//# sourceMappingURL=modmailRepository.js.map