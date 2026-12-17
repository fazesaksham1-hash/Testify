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
var levelRepository_exports = {};
__export(levelRepository_exports, {
  addXp: () => addXp,
  awardXp: () => awardXp,
  countRanked: () => countRanked,
  deleteLevelSettings: () => deleteLevelSettings,
  getLevelLeaderboard: () => getLevelLeaderboard,
  getLevelSettings: () => getLevelSettings,
  getLevelStanding: () => getLevelStanding,
  getRank: () => getRank,
  getUserLevel: () => getUserLevel,
  levelFromXp: () => levelFromXp,
  resetGuildLevels: () => resetGuildLevels,
  saveLevelSettings: () => saveLevelSettings,
  setLevel: () => setLevel
});
module.exports = __toCommonJS(levelRepository_exports);
var import_constants = require("../../config/constants.js");
var import_levelling = require("../models/levelling.schema.js");
const LEAN = { lean: true, returnDocument: "after" };
async function getLevelSettings(guildId) {
  return import_levelling.LevelConfig.findOne({ guildId }).lean().exec();
}
async function saveLevelSettings(guildId, settings) {
  return import_levelling.LevelConfig.findOneAndUpdate(
    { guildId },
    { $set: settings, $setOnInsert: { guildId } },
    { ...LEAN, upsert: true, setDefaultsOnInsert: true }
  ).exec();
}
async function deleteLevelSettings(guildId) {
  const result = await import_levelling.LevelConfig.deleteOne({ guildId }).exec();
  return result.deletedCount > 0;
}
async function getUserLevel(guildId, userId) {
  return import_levelling.UserLevel.findOne({ guildId, userId }).lean().exec();
}
async function getOrCreateUserLevel(guildId, userId) {
  return import_levelling.UserLevel.findOneAndUpdate(
    { guildId, userId },
    { $setOnInsert: { guildId, userId } },
    { ...LEAN, upsert: true, setDefaultsOnInsert: true }
  ).exec();
}
async function awardXp(guildId, userId, amount, cooldownMs = import_constants.LEVELLING.messageCooldownMs) {
  const threshold = new Date(Date.now() - cooldownMs);
  const before = await getOrCreateUserLevel(guildId, userId);
  const updated = await import_levelling.UserLevel.findOneAndUpdate(
    { guildId, userId, $or: [{ lastMessageAt: null }, { lastMessageAt: { $lte: threshold } }] },
    { $inc: { xp: amount }, $set: { lastMessageAt: /* @__PURE__ */ new Date() } },
    LEAN
  ).lean().exec();
  if (!updated) return null;
  const level = levelFromXp(updated.xp);
  if (level !== updated.level) {
    const synced = await import_levelling.UserLevel.findOneAndUpdate({ guildId, userId }, { $set: { level } }, LEAN).lean().exec();
    return { record: synced ?? { ...updated, level }, levelledUp: level > before.level, previousLevel: before.level };
  }
  return { record: updated, levelledUp: false, previousLevel: before.level };
}
function levelFromXp(xp) {
  let level = 0;
  while (import_constants.LEVELLING.xpForLevel(level + 1) <= xp) level += 1;
  return level;
}
async function setLevel(guildId, userId, level) {
  return import_levelling.UserLevel.findOneAndUpdate(
    { guildId, userId },
    { $set: { level, xp: import_constants.LEVELLING.xpForLevel(level) }, $setOnInsert: { guildId, userId } },
    { ...LEAN, upsert: true, setDefaultsOnInsert: true }
  ).exec();
}
async function addXp(guildId, userId, amount) {
  const updated = await import_levelling.UserLevel.findOneAndUpdate(
    { guildId, userId },
    { $inc: { xp: amount }, $setOnInsert: { guildId, userId } },
    { ...LEAN, upsert: true, setDefaultsOnInsert: true }
  ).exec();
  return await import_levelling.UserLevel.findOneAndUpdate({ guildId, userId }, { $set: { level: levelFromXp(updated.xp) } }, LEAN).lean().exec() ?? updated;
}
async function getLevelLeaderboard(guildId, limit, skip = 0) {
  return import_levelling.UserLevel.find({ guildId }).sort({ level: -1, xp: -1, _id: 1 }).skip(skip).limit(limit).lean().exec();
}
async function countRanked(guildId) {
  return import_levelling.UserLevel.countDocuments({ guildId }).exec();
}
async function getRank(guildId, userId) {
  return (await getLevelStanding(guildId, userId))?.rank ?? null;
}
async function getLevelStanding(guildId, userId) {
  const record = await getUserLevel(guildId, userId);
  if (!record) return null;
  const ahead = await import_levelling.UserLevel.countDocuments({
    guildId,
    $or: [{ level: { $gt: record.level } }, { level: record.level, xp: { $gt: record.xp } }]
  }).exec();
  return { level: record.level, xp: record.xp, rank: ahead + 1 };
}
async function resetGuildLevels(guildId) {
  const result = await import_levelling.UserLevel.deleteMany({ guildId }).exec();
  return result.deletedCount;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  addXp,
  awardXp,
  countRanked,
  deleteLevelSettings,
  getLevelLeaderboard,
  getLevelSettings,
  getLevelStanding,
  getRank,
  getUserLevel,
  levelFromXp,
  resetGuildLevels,
  saveLevelSettings,
  setLevel
});
//# sourceMappingURL=levelRepository.js.map