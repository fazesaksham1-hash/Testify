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
var dashboardAccessRepository_exports = {};
__export(dashboardAccessRepository_exports, {
  accessFor: () => accessFor,
  addAccess: () => addAccess,
  changeAccess: () => changeAccess,
  countAccess: () => countAccess,
  findAccess: () => findAccess,
  listAccess: () => listAccess,
  markAccessSeen: () => markAccessSeen,
  purgeDashboardAccess: () => purgeDashboardAccess,
  removeAccess: () => removeAccess
});
module.exports = __toCommonJS(dashboardAccessRepository_exports);
var import_constants = require("../../config/constants.js");
var import_duplicateKey = require("../duplicateKey.util.js");
var import_dashboardAccess = require("../models/dashboardAccess.schema.js");
const FIELDS = "guildId userId username areas addedBy addedByName lastSeenAt createdAt updatedAt";
const SEEN_EVERY_MS = 10 * import_constants.MINUTE_MS;
async function findAccess(guildId, userId) {
  return import_dashboardAccess.DashboardAccess.findOne({ guildId, userId }).select(FIELDS).lean().exec();
}
async function accessFor(userId) {
  return import_dashboardAccess.DashboardAccess.find({ userId }).select("guildId areas").lean().exec();
}
async function listAccess(guildId) {
  return import_dashboardAccess.DashboardAccess.find({ guildId }).sort({ createdAt: 1 }).select(FIELDS).lean().exec();
}
async function countAccess(guildId) {
  return import_dashboardAccess.DashboardAccess.countDocuments({ guildId }).exec();
}
async function addAccess(fields) {
  try {
    const doc = await import_dashboardAccess.DashboardAccess.create({ ...fields, lastSeenAt: null });
    return doc.toObject();
  } catch (error) {
    if ((0, import_duplicateKey.isDuplicateKey)(error)) return null;
    throw error;
  }
}
async function changeAccess(guildId, userId, areas) {
  return import_dashboardAccess.DashboardAccess.findOneAndUpdate(
    { guildId, userId },
    { $set: { areas } },
    { returnDocument: "after", runValidators: true }
  ).select(FIELDS).lean().exec();
}
async function removeAccess(guildId, userId) {
  return (await import_dashboardAccess.DashboardAccess.deleteOne({ guildId, userId }).exec()).deletedCount > 0;
}
async function markAccessSeen(guildId, userId, now = /* @__PURE__ */ new Date()) {
  await import_dashboardAccess.DashboardAccess.updateOne(
    {
      guildId,
      userId,
      $or: [{ lastSeenAt: null }, { lastSeenAt: { $lt: new Date(now.getTime() - SEEN_EVERY_MS) } }]
    },
    { $set: { lastSeenAt: now } },
    { timestamps: false }
  ).exec();
}
async function purgeDashboardAccess(guildId) {
  await import_dashboardAccess.DashboardAccess.deleteMany({ guildId }).exec();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  accessFor,
  addAccess,
  changeAccess,
  countAccess,
  findAccess,
  listAccess,
  markAccessSeen,
  purgeDashboardAccess,
  removeAccess
});
//# sourceMappingURL=dashboardAccessRepository.js.map