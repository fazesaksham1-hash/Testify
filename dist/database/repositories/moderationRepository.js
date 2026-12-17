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
var moderationRepository_exports = {};
__export(moderationRepository_exports, {
  claimExpiredSoftban: () => claimExpiredSoftban,
  clearWarnings: () => clearWarnings,
  createSoftban: () => createSoftban,
  deactivateSoftban: () => deactivateSoftban,
  editWarning: () => editWarning,
  getActiveSoftban: () => getActiveSoftban,
  getWarnLadder: () => getWarnLadder,
  getWarnings: () => getWarnings,
  listActiveSoftbans: () => listActiveSoftbans,
  listGuildWarnings: () => listGuildWarnings,
  purgeWarnLadder: () => purgeWarnLadder,
  recordWarning: () => recordWarning,
  removeWarning: () => removeWarning,
  retrySoftbanAt: () => retrySoftbanAt,
  saveWarnLadder: () => saveWarnLadder,
  setWarningCase: () => setWarningCase,
  setWarningStep: () => setWarningStep,
  warningCounts: () => warningCounts
});
module.exports = __toCommonJS(moderationRepository_exports);
var import_node_crypto = require("node:crypto");
var import_duplicateKey = require("../duplicateKey.util.js");
var import_moderation = require("../models/moderation.schema.js");
const LEAN = { lean: true, returnDocument: "after" };
async function recordWarning(guildId, userId, userTag, executor, reason, countsSince = null) {
  const entry = {
    warnId: (0, import_node_crypto.randomUUID)().slice(0, 8),
    executorId: executor.id,
    executorTag: executor.tag,
    reason,
    timestamp: /* @__PURE__ */ new Date(),
    edits: []
  };
  const push = () => import_moderation.Warnings.findOneAndUpdate(
    { guildId, userId },
    { $push: { warnings: entry }, $set: { userTag }, $setOnInsert: { guildId, userId } },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  ).lean().exec();
  let record;
  try {
    record = await push();
  } catch (error) {
    if (!(0, import_duplicateKey.isDuplicateKey)(error)) throw error;
    record = await push();
  }
  const warnings = record?.warnings ?? [entry];
  const count = countsSince === null ? warnings.length : warnings.filter((warning) => warning.timestamp >= countsSince).length;
  return { entry, count };
}
async function getWarnings(guildId, userId) {
  return import_moderation.Warnings.findOne({ guildId, userId }).lean().exec();
}
async function removeWarning(guildId, userId, warnId) {
  const result = await import_moderation.Warnings.updateOne({ guildId, userId }, { $pull: { warnings: { warnId } } }).exec();
  return result.modifiedCount > 0;
}
async function clearWarnings(guildId, userId) {
  const result = await import_moderation.Warnings.deleteOne({ guildId, userId }).exec();
  return result.deletedCount > 0;
}
async function setWarningStep(guildId, userId, warnId, step, stepProblem) {
  await import_moderation.Warnings.updateOne(
    { guildId, userId, "warnings.warnId": warnId },
    { $set: { "warnings.$.step": step, "warnings.$.stepProblem": stepProblem } }
  ).exec();
}
async function setWarningCase(guildId, userId, warnId, caseNumber) {
  await import_moderation.Warnings.updateOne(
    { guildId, userId, "warnings.warnId": warnId },
    { $set: { "warnings.$.caseNumber": caseNumber } }
  ).exec();
}
async function listGuildWarnings(guildId) {
  return import_moderation.Warnings.find({ guildId, "warnings.0": { $exists: true } }).lean().exec();
}
async function warningCounts(guildId) {
  const rows = await import_moderation.Warnings.aggregate([
    { $match: { guildId, "warnings.0": { $exists: true } } },
    { $project: { _id: "$userId", count: { $size: "$warnings" } } }
  ]).exec();
  return new Map(rows.map((row) => [row._id, row.count]));
}
async function getWarnLadder(guildId) {
  return import_moderation.WarnLadderConfig.findOne({ guildId }).lean().exec();
}
async function saveWarnLadder(guildId, steps, userId, expireAfterDays) {
  return import_moderation.WarnLadderConfig.findOneAndUpdate(
    { guildId },
    {
      $set: { steps, lastModifiedBy: userId, ...expireAfterDays === void 0 ? {} : { expireAfterDays } },
      $setOnInsert: { guildId }
    },
    { upsert: true, returnDocument: "after", lean: true }
  ).exec();
}
async function purgeWarnLadder(guildId) {
  await import_moderation.WarnLadderConfig.deleteMany({ guildId }).exec();
}
async function editWarning(guildId, userId, warnId, newReason, editor) {
  const record = await getWarnings(guildId, userId);
  const existing = record?.warnings.find((warning) => warning.warnId === warnId);
  if (!existing) return false;
  const result = await import_moderation.Warnings.updateOne(
    { guildId, userId, "warnings.warnId": warnId },
    {
      $set: { "warnings.$.reason": newReason },
      $push: {
        "warnings.$.edits": {
          editedById: editor.id,
          editedByTag: editor.tag,
          oldReason: existing.reason,
          newReason,
          editedAt: /* @__PURE__ */ new Date()
        }
      }
    }
  ).exec();
  return result.modifiedCount > 0;
}
async function createSoftban(entry) {
  await import_moderation.Softban.updateMany(
    { guildId: entry.guildId, userId: entry.userId, isActive: true },
    { $set: { isActive: false } }
  ).exec();
  return import_moderation.Softban.create({
    ...entry,
    deleteMessageSeconds: entry.deleteMessageSeconds ?? 0,
    isActive: true
  }).then((doc) => doc.toObject());
}
async function getActiveSoftban(guildId, userId) {
  return import_moderation.Softban.findOne({ guildId, userId, isActive: true }).lean().exec();
}
async function claimExpiredSoftban(now = /* @__PURE__ */ new Date()) {
  return import_moderation.Softban.findOneAndUpdate({ isActive: true, expiresAt: { $lte: now } }, { $set: { isActive: false } }, LEAN).lean().exec();
}
async function retrySoftbanAt(softban, at) {
  await import_moderation.Softban.updateOne(
    { guildId: softban.guildId, userId: softban.userId, isActive: false, expiresAt: softban.expiresAt },
    { $set: { isActive: true, expiresAt: at } }
  ).exec();
}
async function deactivateSoftban(guildId, userId) {
  const result = await import_moderation.Softban.updateMany({ guildId, userId, isActive: true }, { $set: { isActive: false } }).exec();
  return result.modifiedCount > 0;
}
async function listActiveSoftbans(guildId) {
  return import_moderation.Softban.find({ guildId, isActive: true }).sort({ expiresAt: 1 }).lean().exec();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  claimExpiredSoftban,
  clearWarnings,
  createSoftban,
  deactivateSoftban,
  editWarning,
  getActiveSoftban,
  getWarnLadder,
  getWarnings,
  listActiveSoftbans,
  listGuildWarnings,
  purgeWarnLadder,
  recordWarning,
  removeWarning,
  retrySoftbanAt,
  saveWarnLadder,
  setWarningCase,
  setWarningStep,
  warningCounts
});
//# sourceMappingURL=moderationRepository.js.map