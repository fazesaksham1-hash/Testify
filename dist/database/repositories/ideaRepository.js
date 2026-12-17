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
var ideaRepository_exports = {};
__export(ideaRepository_exports, {
  countIdeas: () => countIdeas,
  createIdea: () => createIdea,
  decideIdea: () => decideIdea,
  deleteIdea: () => deleteIdea,
  findIdea: () => findIdea,
  getIdeaSettings: () => getIdeaSettings,
  lastIdeaAt: () => lastIdeaAt,
  listIdeas: () => listIdeas,
  purgeIdeas: () => purgeIdeas,
  saveIdeaSettings: () => saveIdeaSettings,
  setIdeaMessage: () => setIdeaMessage,
  takeIdeaNumber: () => takeIdeaNumber,
  voteOnIdea: () => voteOnIdea
});
module.exports = __toCommonJS(ideaRepository_exports);
var import_idea = require("../models/idea.schema.js");
var import_recordFilter = require("../recordFilter.util.js");
function toIdea(row) {
  return {
    id: row._id.toString(),
    guildId: row.guildId,
    number: row.number,
    channelId: row.channelId,
    messageId: row.messageId ?? null,
    authorId: row.authorId,
    authorName: row.authorName,
    text: row.text,
    status: row.status,
    reason: row.reason,
    decidedBy: row.decidedBy ?? null,
    decidedByName: row.decidedByName ?? null,
    decidedAt: row.decidedAt ?? null,
    upVoters: row.upVoters,
    downVoters: row.downVoters,
    createdAt: row.createdAt
  };
}
async function getIdeaSettings(guildId) {
  return import_idea.IdeaSettingsConfig.findOne({ guildId }).select("enabled channelId").lean().exec();
}
async function saveIdeaSettings(guildId, changes, updatedBy) {
  const row = await import_idea.IdeaSettingsConfig.findOneAndUpdate(
    { guildId },
    { $set: { ...changes, updatedBy } },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  ).select("enabled channelId").lean().exec();
  return row;
}
async function takeIdeaNumber(guildId) {
  const row = await import_idea.IdeaSettingsConfig.findOneAndUpdate(
    { guildId },
    { $inc: { nextNumber: 1 } },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  ).select("nextNumber").lean().exec();
  return row.nextNumber;
}
async function createIdea(fields) {
  const doc = await import_idea.Idea.create({ ...fields, status: "open", upVoters: [], downVoters: [] });
  return toIdea(doc.toObject());
}
async function lastIdeaAt(guildId, authorId) {
  const row = await import_idea.Idea.findOne({ guildId, authorId }).sort({ createdAt: -1 }).select("createdAt").lean().exec();
  return row?.createdAt ?? null;
}
async function setIdeaMessage(guildId, ideaId, messageId) {
  const filter = (0, import_recordFilter.recordIn)(guildId, ideaId);
  if (filter !== null) await import_idea.Idea.updateOne(filter, { $set: { messageId } }).exec();
}
async function findIdea(guildId, ideaId) {
  const filter = (0, import_recordFilter.recordIn)(guildId, ideaId);
  if (filter === null) return null;
  const row = await import_idea.Idea.findOne(filter).lean().exec();
  return row === null ? null : toIdea(row);
}
async function voteOnIdea(guildId, ideaId, userId, side) {
  const filter = (0, import_recordFilter.recordIn)(guildId, ideaId);
  if (filter === null) return null;
  const mine = side === "up" ? "upVoters" : "downVoters";
  const theirs = side === "up" ? "downVoters" : "upVoters";
  const withdrawn = await import_idea.Idea.findOneAndUpdate(
    { ...filter, status: "open", [mine]: userId },
    { $pull: { [mine]: userId } },
    { returnDocument: "after" }
  ).lean().exec();
  if (withdrawn !== null) return toIdea(withdrawn);
  const cast = await import_idea.Idea.findOneAndUpdate(
    { ...filter, status: "open" },
    { $addToSet: { [mine]: userId }, $pull: { [theirs]: userId } },
    { returnDocument: "after" }
  ).lean().exec();
  return cast === null ? null : toIdea(cast);
}
async function decideIdea(guildId, ideaId, decision) {
  const filter = (0, import_recordFilter.recordIn)(guildId, ideaId);
  if (filter === null) return null;
  const reopened = decision.status === "open";
  const row = await import_idea.Idea.findOneAndUpdate(
    filter,
    {
      $set: {
        status: decision.status,
        reason: reopened ? "" : decision.reason,
        decidedBy: reopened ? null : decision.by,
        decidedByName: reopened ? null : decision.byName,
        decidedAt: reopened ? null : decision.at
      }
    },
    { returnDocument: "after" }
  ).lean().exec();
  return row === null ? null : toIdea(row);
}
async function listIdeas(guildId, status, page) {
  const filter = status === "all" ? { guildId } : { guildId, status };
  const [rows, total] = await Promise.all([
    import_idea.Idea.find(filter).sort({ number: -1 }).skip(page.skip).limit(page.limit).lean().exec(),
    import_idea.Idea.countDocuments(filter).exec()
  ]);
  return { items: rows.map(toIdea), total };
}
async function countIdeas(guildId) {
  const rows = await import_idea.Idea.aggregate([
    { $match: { guildId } },
    { $group: { _id: "$status", count: { $sum: 1 } } }
  ]).exec();
  const counts = { open: 0, accepted: 0, declined: 0 };
  for (const row of rows) counts[row._id] = row.count;
  return counts;
}
async function deleteIdea(guildId, ideaId) {
  const filter = (0, import_recordFilter.recordIn)(guildId, ideaId);
  if (filter === null) return null;
  const row = await import_idea.Idea.findOneAndDelete(filter).lean().exec();
  return row === null ? null : toIdea(row);
}
async function purgeIdeas(guildId) {
  await Promise.all([import_idea.Idea.deleteMany({ guildId }).exec(), import_idea.IdeaSettingsConfig.deleteMany({ guildId }).exec()]);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  countIdeas,
  createIdea,
  decideIdea,
  deleteIdea,
  findIdea,
  getIdeaSettings,
  lastIdeaAt,
  listIdeas,
  purgeIdeas,
  saveIdeaSettings,
  setIdeaMessage,
  takeIdeaNumber,
  voteOnIdea
});
//# sourceMappingURL=ideaRepository.js.map