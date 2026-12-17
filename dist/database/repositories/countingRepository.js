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
var countingRepository_exports = {};
__export(countingRepository_exports, {
  advanceCount: () => advanceCount,
  disableCounting: () => disableCounting,
  getCounting: () => getCounting,
  purgeCounting: () => purgeCounting,
  resetCount: () => resetCount,
  setCounting: () => setCounting
});
module.exports = __toCommonJS(countingRepository_exports);
var import_counting = require("../models/counting.schema.js");
const UPSERT = {
  upsert: true,
  returnDocument: "after",
  lean: true,
  setDefaultsOnInsert: true
};
async function getCounting(guildId) {
  return import_counting.Counting.findOne({ guildId }).lean().exec();
}
async function setCounting(guildId, channelId, maxCount) {
  return import_counting.Counting.findOneAndUpdate(
    { guildId },
    { $set: { channelId, maxCount }, $setOnInsert: { count: 0, lastUserId: null } },
    UPSERT
  ).exec();
}
async function disableCounting(guildId) {
  return (await import_counting.Counting.deleteOne({ guildId }).exec()).deletedCount > 0;
}
async function advanceCount(guildId, expected, userId) {
  return import_counting.Counting.findOneAndUpdate(
    { guildId, count: expected - 1, lastUserId: { $ne: userId } },
    { $set: { count: expected, lastUserId: userId } },
    { returnDocument: "after", lean: true }
  ).lean().exec();
}
async function resetCount(guildId, from) {
  const filter = from === void 0 ? { guildId } : { guildId, count: from };
  const result = await import_counting.Counting.updateOne(filter, { $set: { count: 0, lastUserId: null } }).exec();
  return result.matchedCount > 0;
}
async function purgeCounting(guildId) {
  await import_counting.Counting.deleteMany({ guildId }).exec();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  advanceCount,
  disableCounting,
  getCounting,
  purgeCounting,
  resetCount,
  setCounting
});
//# sourceMappingURL=countingRepository.js.map