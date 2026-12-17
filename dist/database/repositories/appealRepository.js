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
var appealRepository_exports = {};
__export(appealRepository_exports, {
  appealGuildIds: () => appealGuildIds,
  countOpenAppeals: () => countOpenAppeals,
  createAppeal: () => createAppeal,
  decideAppeal: () => decideAppeal,
  deleteAppeal: () => deleteAppeal,
  getAppealSettings: () => getAppealSettings,
  latestAppeal: () => latestAppeal,
  listAppeals: () => listAppeals,
  purgeAppeals: () => purgeAppeals,
  reopenAppeal: () => reopenAppeal,
  saveAppealSettings: () => saveAppealSettings,
  setAppealMessage: () => setAppealMessage,
  userAppeals: () => userAppeals
});
module.exports = __toCommonJS(appealRepository_exports);
var import_constants = require("../../config/constants.js");
var import_duplicateKey = require("../duplicateKey.util.js");
var import_appeal = require("../models/appeal.schema.js");
var import_recordFilter = require("../recordFilter.util.js");
var import_shared = require("@testify/shared");
function toAppeal(row) {
  return {
    id: row._id.toString(),
    guildId: row.guildId,
    userId: row.userId,
    username: row.username,
    text: row.text,
    status: row.status,
    reason: row.reason,
    decidedBy: row.decidedBy ?? null,
    decidedByName: row.decidedByName ?? null,
    decidedAt: row.decidedAt ?? null,
    channelId: row.channelId ?? null,
    messageId: row.messageId ?? null,
    createdAt: row.createdAt
  };
}
const SETTINGS = "enabled channelId cooldownDays";
async function getAppealSettings(guildId) {
  return import_appeal.AppealSettingsConfig.findOne({ guildId }).select(SETTINGS).lean().exec();
}
async function saveAppealSettings(guildId, changes, updatedBy) {
  await import_appeal.AppealSettingsConfig.updateOne(
    { guildId },
    { $set: { ...changes, updatedBy } },
    { upsert: true, setDefaultsOnInsert: true }
  ).exec();
}
async function appealGuildIds() {
  const rows = await import_appeal.AppealSettingsConfig.find({ enabled: true, channelId: { $ne: null } }).select("guildId").lean().exec();
  return rows.map((row) => row.guildId);
}
async function createAppeal(fields) {
  try {
    const doc = await import_appeal.Appeal.create({ ...fields, status: "open" });
    return toAppeal(doc.toObject());
  } catch (error) {
    if ((0, import_duplicateKey.isDuplicateKey)(error)) return null;
    throw error;
  }
}
async function latestAppeal(guildId, userId) {
  const row = await import_appeal.Appeal.findOne({ guildId, userId }).sort({ createdAt: -1 }).lean().exec();
  return row === null ? null : toAppeal(row);
}
async function userAppeals(userId, limit = 50) {
  const rows = await import_appeal.Appeal.find({ userId }).sort({ createdAt: -1 }).limit(limit).lean().exec();
  return rows.map(toAppeal);
}
async function setAppealMessage(guildId, appealId, place) {
  const filter = (0, import_recordFilter.recordIn)(guildId, appealId);
  if (filter !== null) await import_appeal.Appeal.updateOne(filter, { $set: place }).exec();
}
async function decideAppeal(guildId, appealId, decision) {
  const filter = (0, import_recordFilter.recordIn)(guildId, appealId);
  if (filter === null) return null;
  const row = await import_appeal.Appeal.findOneAndUpdate(
    { ...filter, status: "open" },
    {
      $set: {
        status: decision.status,
        reason: decision.reason,
        decidedBy: decision.by,
        decidedByName: decision.byName,
        decidedAt: decision.at,
        expiresAt: new Date(decision.at.getTime() + import_shared.APPEAL_LIMITS.keepDays * import_constants.DAY_MS)
      }
    },
    { returnDocument: "after" }
  ).lean().exec();
  return row === null ? null : toAppeal(row);
}
async function reopenAppeal(guildId, appealId) {
  const filter = (0, import_recordFilter.recordIn)(guildId, appealId);
  if (filter === null) return;
  await import_appeal.Appeal.updateOne(filter, {
    $set: { status: "open", reason: "", decidedBy: null, decidedByName: null, decidedAt: null, expiresAt: null }
  }).exec();
}
async function deleteAppeal(guildId, appealId) {
  const filter = (0, import_recordFilter.recordIn)(guildId, appealId);
  if (filter !== null) await import_appeal.Appeal.deleteOne(filter).exec();
}
async function listAppeals(guildId, status, page) {
  const filter = status === "all" ? { guildId } : { guildId, status };
  const [rows, total] = await Promise.all([
    import_appeal.Appeal.find(filter).sort({ createdAt: -1 }).skip(page.skip).limit(page.limit).lean().exec(),
    import_appeal.Appeal.countDocuments(filter).exec()
  ]);
  return { items: rows.map(toAppeal), total };
}
async function countOpenAppeals(guildId) {
  return import_appeal.Appeal.countDocuments({ guildId, status: "open" }).exec();
}
async function purgeAppeals(guildId) {
  await Promise.all([import_appeal.Appeal.deleteMany({ guildId }).exec(), import_appeal.AppealSettingsConfig.deleteMany({ guildId }).exec()]);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  appealGuildIds,
  countOpenAppeals,
  createAppeal,
  decideAppeal,
  deleteAppeal,
  getAppealSettings,
  latestAppeal,
  listAppeals,
  purgeAppeals,
  reopenAppeal,
  saveAppealSettings,
  setAppealMessage,
  userAppeals
});
//# sourceMappingURL=appealRepository.js.map