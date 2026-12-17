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
var blacklistRepository_exports = {};
__export(blacklistRepository_exports, {
  addToBlacklist: () => addToBlacklist,
  clearBlacklistCache: () => clearBlacklistCache,
  findBlacklistEntry: () => findBlacklistEntry,
  listBlacklist: () => listBlacklist,
  removeFromBlacklist: () => removeFromBlacklist
});
module.exports = __toCommonJS(blacklistRepository_exports);
var import_constants = require("../../config/constants.js");
var import_moderation = require("../models/moderation.schema.js");
var import_readCache = require("../readCache.util.js");
const cache = new import_readCache.ReadCache(import_constants.CACHE.blacklistTtlMs);
async function findBlacklistEntry(userId) {
  return cache.read(userId, () => import_moderation.Blacklist.findOne({ userId }).lean().exec());
}
async function addToBlacklist(userId, reason) {
  try {
    return await import_moderation.Blacklist.findOneAndUpdate(
      { userId },
      { $set: { reason }, $setOnInsert: { userId } },
      { upsert: true, returnDocument: "after", lean: true, setDefaultsOnInsert: true }
    ).exec();
  } finally {
    cache.forget(userId);
  }
}
async function removeFromBlacklist(userId) {
  try {
    return (await import_moderation.Blacklist.deleteOne({ userId }).exec()).deletedCount > 0;
  } finally {
    cache.forget(userId);
  }
}
async function listBlacklist(limit = 100) {
  return import_moderation.Blacklist.find().sort({ createdAt: -1 }).limit(limit).lean().exec();
}
function clearBlacklistCache() {
  cache.clear();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  addToBlacklist,
  clearBlacklistCache,
  findBlacklistEntry,
  listBlacklist,
  removeFromBlacklist
});
//# sourceMappingURL=blacklistRepository.js.map