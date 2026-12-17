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
var lottery_schema_exports = {};
__export(lottery_schema_exports, {
  Lottery: () => Lottery
});
module.exports = __toCommonJS(lottery_schema_exports);
var import_mongoose = require("mongoose");
const entrySchema = new import_mongoose.Schema(
  {
    userId: { type: String, required: true },
    userTag: { type: String, required: true },
    tickets: { type: Number, required: true, default: 1 },
    enteredAt: { type: Date, required: true, default: Date.now }
  },
  { _id: false }
);
const winnerSchema = new import_mongoose.Schema(
  {
    userId: { type: String, required: true },
    userTag: { type: String, required: true },
    prizeAmount: { type: Number, required: true }
  },
  { _id: false }
);
const drawSchema = new import_mongoose.Schema(
  {
    drawTime: { type: Date, required: true },
    totalPrizePool: { type: Number, required: true },
    totalTickets: { type: Number, required: true },
    winners: { type: [winnerSchema], required: true, default: [] }
  },
  { _id: false }
);
const lotterySchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true, unique: true },
    isActive: { type: Boolean, required: true, default: true },
    isFrozen: { type: Boolean, required: true, default: false },
    entryFee: { type: Number, required: true },
    prizePool: { type: Number, required: true, default: 0 },
    basePrizePool: { type: Number, required: true, default: 0 },
    maxWinners: { type: Number, required: true, default: 1 },
    frequency: { type: String, required: true, enum: ["hourly", "daily", "weekly"], default: "weekly" },
    nextDrawTime: { type: Date, required: true },
    announcementChannelId: { type: String, required: true },
    createdBy: { type: String, required: true },
    lastModifiedBy: { type: String, required: true },
    entries: { type: [entrySchema], required: true, default: [] },
    history: { type: [drawSchema], required: true, default: [] }
  },
  { timestamps: true }
);
lotterySchema.index({ isActive: 1, isFrozen: 1, nextDrawTime: 1 });
const Lottery = (0, import_mongoose.model)("Lottery", lotterySchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  Lottery
});
//# sourceMappingURL=lottery.schema.js.map