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
var autoResponderRepository_exports = {};
__export(autoResponderRepository_exports, {
  clearAutoResponderCache: () => clearAutoResponderCache,
  createAutoResponder: () => createAutoResponder,
  deleteAutoResponder: () => deleteAutoResponder,
  findAutoResponder: () => findAutoResponder,
  listAutoResponders: () => listAutoResponders,
  purgeAutoResponders: () => purgeAutoResponders,
  updateAutoResponder: () => updateAutoResponder
});
module.exports = __toCommonJS(autoResponderRepository_exports);
var import_mongoose = require("mongoose");
var import_duplicateKey = require("../duplicateKey.util.js");
var import_autoResponder = require("../models/autoResponder.schema.js");
var import_readCache = require("../readCache.util.js");
var import_shared = require("@testify/shared");
const cache = new import_readCache.ReadCache();
function toResponder(row) {
  return { id: row._id.toString(), trigger: row.trigger, match: row.match, reply: row.reply };
}
async function listAutoResponders(guildId) {
  return cache.read(guildId, async () => {
    const rows = await import_autoResponder.AutoResponderEntry.find({ guildId }).sort({ createdAt: 1, _id: 1 }).lean().exec();
    return rows.map(toResponder);
  });
}
async function findAutoResponder(guildId, id) {
  if (!(0, import_mongoose.isValidObjectId)(id)) return null;
  const row = await import_autoResponder.AutoResponderEntry.findOne({ _id: id, guildId }).lean().exec();
  return row === null ? null : toResponder(row);
}
async function createAutoResponder(guildId, input, updatedBy) {
  try {
    const row = await import_autoResponder.AutoResponderEntry.create({ guildId, ...input, key: (0, import_shared.triggerKey)(input.trigger), updatedBy });
    return toResponder(row.toObject());
  } catch (error) {
    if ((0, import_duplicateKey.isDuplicateKey)(error)) return null;
    throw error;
  } finally {
    cache.forget(guildId);
  }
}
async function updateAutoResponder(guildId, id, input, updatedBy) {
  if (!(0, import_mongoose.isValidObjectId)(id)) return "missing";
  try {
    const row = await import_autoResponder.AutoResponderEntry.findOneAndUpdate(
      { _id: id, guildId },
      { $set: { ...input, key: (0, import_shared.triggerKey)(input.trigger), updatedBy } },
      { returnDocument: "after" }
    ).lean().exec();
    return row === null ? "missing" : toResponder(row);
  } catch (error) {
    if ((0, import_duplicateKey.isDuplicateKey)(error)) return "duplicate";
    throw error;
  } finally {
    cache.forget(guildId);
  }
}
async function deleteAutoResponder(guildId, id) {
  if (!(0, import_mongoose.isValidObjectId)(id)) return false;
  const { deletedCount } = await import_autoResponder.AutoResponderEntry.deleteOne({ _id: id, guildId }).exec();
  cache.forget(guildId);
  return deletedCount > 0;
}
function clearAutoResponderCache() {
  cache.clear();
}
async function purgeAutoResponders(guildId) {
  await import_autoResponder.AutoResponderEntry.deleteMany({ guildId }).exec();
  cache.forget(guildId);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  clearAutoResponderCache,
  createAutoResponder,
  deleteAutoResponder,
  findAutoResponder,
  listAutoResponders,
  purgeAutoResponders,
  updateAutoResponder
});
//# sourceMappingURL=autoResponderRepository.js.map