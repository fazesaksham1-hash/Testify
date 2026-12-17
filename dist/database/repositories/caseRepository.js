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
var caseRepository_exports = {};
__export(caseRepository_exports, {
  createCase: () => createCase,
  findCase: () => findCase,
  getCaseSettings: () => getCaseSettings,
  listCases: () => listCases,
  nextCaseNumber: () => nextCaseNumber,
  purgeCaseSettings: () => purgeCaseSettings,
  saveCaseSettings: () => saveCaseSettings
});
module.exports = __toCommonJS(caseRepository_exports);
var import_modCase = require("../models/modCase.schema.js");
const CASE = "guildId number action userId username moderatorId moderatorName reason durationMs createdAt";
async function nextCaseNumber(guildId) {
  const counter = await import_modCase.ModCaseCounter.findOneAndUpdate(
    { guildId },
    { $inc: { last: 1 } },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  ).lean().exec();
  return counter.last;
}
async function createCase(guildId, number, fields) {
  const row = await import_modCase.ModCaseEntry.create({ guildId, number, ...fields });
  const { updatedAt: _updatedAt, ...stored } = row.toObject();
  return stored;
}
async function findCase(guildId, number) {
  return import_modCase.ModCaseEntry.findOne({ guildId, number }).select(CASE).lean().exec();
}
async function listCases(guildId, userId) {
  return import_modCase.ModCaseEntry.find(userId === void 0 ? { guildId } : { guildId, userId }).select(CASE).sort({ number: -1 }).lean().exec();
}
async function getCaseSettings(guildId) {
  return import_modCase.ModCaseSettings.findOne({ guildId }).select("logChannelId").lean().exec();
}
async function saveCaseSettings(guildId, logChannelId, updatedBy) {
  await import_modCase.ModCaseSettings.updateOne({ guildId }, { $set: { logChannelId, updatedBy } }, { upsert: true }).exec();
}
async function purgeCaseSettings(guildId) {
  await import_modCase.ModCaseSettings.deleteMany({ guildId }).exec();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createCase,
  findCase,
  getCaseSettings,
  listCases,
  nextCaseNumber,
  purgeCaseSettings,
  saveCaseSettings
});
//# sourceMappingURL=caseRepository.js.map