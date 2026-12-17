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
var reminderRepository_exports = {};
__export(reminderRepository_exports, {
  cancelReminder: () => cancelReminder,
  claimDueReminder: () => claimDueReminder,
  countReminders: () => countReminders,
  createReminder: () => createReminder,
  editReminder: () => editReminder,
  findReminder: () => findReminder,
  finishReminder: () => finishReminder,
  listReminders: () => listReminders,
  setReminderDelivery: () => setReminderDelivery
});
module.exports = __toCommonJS(reminderRepository_exports);
var import_mongoose = require("mongoose");
var import_reminder = require("../models/reminder.schema.js");
function toReminder(row) {
  return {
    id: row._id.toString(),
    userId: row.userId,
    guildId: row.guildId ?? null,
    channelId: row.channelId ?? null,
    text: row.text,
    dueAt: row.dueAt,
    deliver: row.deliver,
    createdAt: row.createdAt
  };
}
function owned(userId, reminderId) {
  return (0, import_mongoose.isValidObjectId)(reminderId) ? { userId, _id: reminderId } : null;
}
async function createReminder(fields) {
  const doc = await import_reminder.Reminder.create({ ...fields, claimedUntil: null });
  return toReminder(doc.toObject());
}
async function countReminders(userId) {
  return import_reminder.Reminder.countDocuments({ userId }).exec();
}
async function listReminders(userId) {
  const rows = await import_reminder.Reminder.find({ userId }).sort({ dueAt: 1 }).lean().exec();
  return rows.map(toReminder);
}
async function findReminder(userId, reminderId) {
  const filter = owned(userId, reminderId);
  if (filter === null) return null;
  const row = await import_reminder.Reminder.findOne(filter).lean().exec();
  return row === null ? null : toReminder(row);
}
async function setReminderDelivery(userId, reminderId, deliver) {
  const filter = owned(userId, reminderId);
  if (filter === null) return null;
  const row = await import_reminder.Reminder.findOneAndUpdate(filter, { $set: { deliver } }, { returnDocument: "after" }).lean().exec();
  return row === null ? null : toReminder(row);
}
async function editReminder(userId, reminderId, change, now = /* @__PURE__ */ new Date()) {
  const filter = owned(userId, reminderId);
  if (filter === null) return null;
  const row = await import_reminder.Reminder.findOneAndUpdate(
    { ...filter, $or: [{ claimedUntil: null }, { claimedUntil: { $lte: now } }] },
    { $set: { text: change.text, dueAt: change.dueAt } },
    { returnDocument: "after" }
  ).lean().exec();
  return row === null ? null : toReminder(row);
}
async function cancelReminder(userId, reminderId) {
  const filter = owned(userId, reminderId);
  if (filter === null) return false;
  return (await import_reminder.Reminder.deleteOne(filter).exec()).deletedCount > 0;
}
async function claimDueReminder(now, leaseMs) {
  const row = await import_reminder.Reminder.findOneAndUpdate(
    { dueAt: { $lte: now }, $or: [{ claimedUntil: null }, { claimedUntil: { $lte: now } }] },
    { $set: { claimedUntil: new Date(now.getTime() + leaseMs) } },
    { returnDocument: "after", sort: { dueAt: 1 } }
  ).lean().exec();
  return row === null ? null : toReminder(row);
}
async function finishReminder(reminderId) {
  if (!(0, import_mongoose.isValidObjectId)(reminderId)) return;
  await import_reminder.Reminder.deleteOne({ _id: reminderId }).exec();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  cancelReminder,
  claimDueReminder,
  countReminders,
  createReminder,
  editReminder,
  findReminder,
  finishReminder,
  listReminders,
  setReminderDelivery
});
//# sourceMappingURL=reminderRepository.js.map