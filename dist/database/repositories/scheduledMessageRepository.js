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
var scheduledMessageRepository_exports = {};
__export(scheduledMessageRepository_exports, {
  claimDueSchedule: () => claimDueSchedule,
  countSchedules: () => countSchedules,
  createSchedule: () => createSchedule,
  deleteSchedule: () => deleteSchedule,
  findSchedule: () => findSchedule,
  listSchedules: () => listSchedules,
  purgeSchedules: () => purgeSchedules,
  settleSchedule: () => settleSchedule,
  updateSchedule: () => updateSchedule
});
module.exports = __toCommonJS(scheduledMessageRepository_exports);
var import_scheduledMessage = require("../models/scheduledMessage.schema.js");
var import_recordFilter = require("../recordFilter.util.js");
function toSchedule(row) {
  return {
    id: row._id.toString(),
    guildId: row.guildId,
    channelId: row.channelId,
    message: row.message,
    repeat: row.repeat,
    nextAt: row.nextAt
  };
}
async function listSchedules(guildId) {
  const rows = await import_scheduledMessage.ScheduledPost.find({ guildId }).sort({ nextAt: 1, _id: 1 }).lean().exec();
  return rows.map(toSchedule);
}
async function countSchedules(guildId) {
  return import_scheduledMessage.ScheduledPost.countDocuments({ guildId }).exec();
}
async function findSchedule(guildId, id) {
  const filter = (0, import_recordFilter.recordIn)(guildId, id);
  if (filter === null) return null;
  const row = await import_scheduledMessage.ScheduledPost.findOne(filter).lean().exec();
  return row === null ? null : toSchedule(row);
}
async function createSchedule(guildId, fields, updatedBy) {
  const row = await import_scheduledMessage.ScheduledPost.create({ guildId, ...fields, claimedUntil: null, updatedBy });
  return toSchedule(row.toObject());
}
async function updateSchedule(guildId, id, fields, updatedBy) {
  const filter = (0, import_recordFilter.recordIn)(guildId, id);
  if (filter === null) return null;
  const row = await import_scheduledMessage.ScheduledPost.findOneAndUpdate(
    filter,
    { $set: { ...fields, claimedUntil: null, updatedBy } },
    { returnDocument: "after" }
  ).lean().exec();
  return row === null ? null : toSchedule(row);
}
async function deleteSchedule(guildId, id) {
  const filter = (0, import_recordFilter.recordIn)(guildId, id);
  if (filter === null) return false;
  return (await import_scheduledMessage.ScheduledPost.deleteOne(filter).exec()).deletedCount > 0;
}
async function claimDueSchedule(now, leaseMs) {
  const row = await import_scheduledMessage.ScheduledPost.findOneAndUpdate(
    { nextAt: { $lte: now }, $or: [{ claimedUntil: null }, { claimedUntil: { $lte: now } }] },
    { $set: { claimedUntil: new Date(now.getTime() + leaseMs) } },
    { returnDocument: "after", sort: { nextAt: 1 } }
  ).lean().exec();
  return row === null ? null : toSchedule(row);
}
async function settleSchedule(claimed, nextAt) {
  const filter = { _id: claimed.id, nextAt: claimed.nextAt };
  if (nextAt === null) {
    await import_scheduledMessage.ScheduledPost.deleteOne(filter).exec();
    return;
  }
  await import_scheduledMessage.ScheduledPost.updateOne(filter, { $set: { nextAt, claimedUntil: null } }).exec();
}
async function purgeSchedules(guildId) {
  await import_scheduledMessage.ScheduledPost.deleteMany({ guildId }).exec();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  claimDueSchedule,
  countSchedules,
  createSchedule,
  deleteSchedule,
  findSchedule,
  listSchedules,
  purgeSchedules,
  settleSchedule,
  updateSchedule
});
//# sourceMappingURL=scheduledMessageRepository.js.map