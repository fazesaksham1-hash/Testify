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
var lotteryRepository_exports = {};
__export(lotteryRepository_exports, {
  addEntry: () => addEntry,
  claimDueDraw: () => claimDueDraw,
  deleteLottery: () => deleteLottery,
  getLottery: () => getLottery,
  intervalFor: () => intervalFor,
  recordDraw: () => recordDraw,
  saveLottery: () => saveLottery
});
module.exports = __toCommonJS(lotteryRepository_exports);
var import_constants = require("../../config/constants.js");
var import_lottery = require("../models/lottery.schema.js");
const UPSERT = {
  upsert: true,
  returnDocument: "after",
  lean: true,
  setDefaultsOnInsert: true
};
function intervalFor(frequency) {
  switch (frequency) {
    case "hourly":
      return import_constants.HOUR_MS;
    case "daily":
      return import_constants.DAY_MS;
    case "weekly":
      return import_constants.WEEK_MS;
  }
}
async function getLottery(guildId) {
  return import_lottery.Lottery.findOne({ guildId }).lean().exec();
}
async function saveLottery(guildId, fields) {
  return import_lottery.Lottery.findOneAndUpdate(
    { guildId },
    {
      $set: fields,
      $setOnInsert: { guildId, createdBy: fields.lastModifiedBy, prizePool: fields.basePrizePool ?? 0 }
    },
    UPSERT
  ).exec();
}
async function deleteLottery(guildId) {
  return (await import_lottery.Lottery.deleteOne({ guildId }).exec()).deletedCount > 0;
}
async function addEntry(guildId, entry, feePaid) {
  const open = { guildId, isActive: true, isFrozen: false };
  const stack = () => import_lottery.Lottery.findOneAndUpdate(
    { ...open, "entries.userId": entry.userId },
    { $inc: { "entries.$.tickets": entry.tickets, prizePool: feePaid } },
    { returnDocument: "after", lean: true }
  ).lean().exec();
  const stacked = await stack();
  if (stacked) return stacked;
  const pushed = await import_lottery.Lottery.findOneAndUpdate(
    { ...open, "entries.userId": { $ne: entry.userId } },
    {
      $push: { entries: { ...entry, enteredAt: /* @__PURE__ */ new Date() } },
      $inc: { prizePool: feePaid }
    },
    { returnDocument: "after", lean: true }
  ).lean().exec();
  return pushed ?? stack();
}
async function claimDueDraw(now = /* @__PURE__ */ new Date()) {
  const due = await import_lottery.Lottery.findOne({ isActive: true, isFrozen: false, nextDrawTime: { $lte: now } }).lean().exec();
  if (!due) return null;
  const nextDrawTime = new Date(now.getTime() + intervalFor(due.frequency));
  return import_lottery.Lottery.findOneAndUpdate(
    { guildId: due.guildId, nextDrawTime: due.nextDrawTime },
    { $set: { nextDrawTime } },
    { returnDocument: "after", lean: true }
  ).lean().exec();
}
async function recordDraw(drawn, draw) {
  const ticketsOf = /* @__PURE__ */ new Map();
  for (const entry of drawn.entries) ticketsOf.set(entry.userId, (ticketsOf.get(entry.userId) ?? 0) + entry.tickets);
  const base = Number.isFinite(drawn.basePrizePool) ? drawn.basePrizePool : 0;
  const taken = { prizePool: base - drawn.prizePool };
  const arrayFilters = [...ticketsOf].map(([userId, tickets], index) => {
    taken[`entries.$[e${String(index)}].tickets`] = -tickets;
    return { [`e${String(index)}.userId`]: userId };
  });
  await import_lottery.Lottery.updateOne(
    { guildId: drawn.guildId },
    { $push: { history: { $each: [draw], $slice: -25 } }, $inc: taken },
    arrayFilters.length === 0 ? {} : { arrayFilters }
  ).exec();
  await import_lottery.Lottery.updateOne({ guildId: drawn.guildId }, { $pull: { entries: { tickets: { $lte: 0 } } } }).exec();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  addEntry,
  claimDueDraw,
  deleteLottery,
  getLottery,
  intervalFor,
  recordDraw,
  saveLottery
});
//# sourceMappingURL=lotteryRepository.js.map