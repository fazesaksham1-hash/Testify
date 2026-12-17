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
var afkRepository_exports = {};
__export(afkRepository_exports, {
  clearAfk: () => clearAfk,
  clearAfkCache: () => clearAfkCache,
  findAway: () => findAway,
  purgeAfk: () => purgeAfk,
  setAfk: () => setAfk
});
module.exports = __toCommonJS(afkRepository_exports);
var import_afk = require("../models/afk.schema.js");
var import_readCache = require("../readCache.util.js");
const away = new import_readCache.ReadCache();
async function awayIn(guildId) {
  return away.read(guildId, async () => {
    const rows = await import_afk.AfkStatus.find({ guildId }, { userId: 1 }).lean().exec();
    return new Set(rows.map((row) => row.userId));
  });
}
function toAfk(row) {
  return { userId: row.userId, note: row.note, updatedAt: row.updatedAt };
}
async function setAfk(guildId, userId, note) {
  const row = await import_afk.AfkStatus.findOneAndUpdate(
    { guildId, userId },
    { $set: { note } },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  ).lean().exec();
  away.forget(guildId);
  return toAfk(row);
}
async function findAway(guildId, userIds) {
  if (userIds.length === 0) return [];
  const set = await awayIn(guildId);
  const wanted = userIds.filter((userId) => set.has(userId));
  if (wanted.length === 0) return [];
  const rows = await import_afk.AfkStatus.find({ guildId, userId: { $in: wanted } }).lean().exec();
  return rows.map(toAfk);
}
async function clearAfk(guildId, userId) {
  const set = await awayIn(guildId);
  if (!set.has(userId)) return null;
  const row = await import_afk.AfkStatus.findOneAndDelete({ guildId, userId }).lean().exec();
  away.forget(guildId);
  return row === null ? null : toAfk(row);
}
function clearAfkCache() {
  away.clear();
}
async function purgeAfk(guildId) {
  await import_afk.AfkStatus.deleteMany({ guildId }).exec();
  away.forget(guildId);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  clearAfk,
  clearAfkCache,
  findAway,
  purgeAfk,
  setAfk
});
//# sourceMappingURL=afkRepository.js.map