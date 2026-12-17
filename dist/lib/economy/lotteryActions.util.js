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
var lotteryActions_util_exports = {};
__export(lotteryActions_util_exports, {
  applyLottery: () => applyLottery,
  normaliseLottery: () => normaliseLottery,
  readLottery: () => readLottery
});
module.exports = __toCommonJS(lotteryActions_util_exports);
var import_lotteryRepository = require("../../database/repositories/lotteryRepository.js");
var import_problemText = require("../format/problemText.util.js");
var import_shared = require("@testify/shared");
const DEFAULTS = { entryFee: 100, basePrizePool: 0, maxWinners: 1, frequency: "weekly" };
function normaliseLottery(record) {
  const entries = record?.entries ?? [];
  return {
    enabled: record?.isActive ?? false,
    frozen: record?.isFrozen ?? false,
    entryFee: record?.entryFee ?? DEFAULTS.entryFee,
    basePrizePool: record?.basePrizePool ?? DEFAULTS.basePrizePool,
    maxWinners: record?.maxWinners ?? DEFAULTS.maxWinners,
    frequency: record?.frequency ?? DEFAULTS.frequency,
    announcementChannelId: record?.announcementChannelId ?? null,
    prizePool: record?.prizePool ?? 0,
    ticketsSold: entries.reduce((total, entry) => total + entry.tickets, 0),
    entrants: entries.length,
    nextDrawAt: record?.nextDrawTime.toISOString() ?? null,
    history: (record?.history ?? []).slice(-5).reverse().map((draw) => ({
      at: draw.drawTime.toISOString(),
      prizePool: draw.totalPrizePool,
      tickets: draw.totalTickets,
      winners: draw.winners.map((winner) => ({ userTag: winner.userTag, prizeAmount: winner.prizeAmount }))
    }))
  };
}
async function readLottery(guildId) {
  return normaliseLottery(await (0, import_lotteryRepository.getLottery)(guildId));
}
async function applyLottery(guildId, patch, actorId) {
  const current = await readLottery(guildId);
  const next = {
    ...current,
    entryFee: patch.entryFee ?? current.entryFee,
    basePrizePool: patch.basePrizePool ?? current.basePrizePool,
    maxWinners: patch.maxWinners ?? current.maxWinners,
    frequency: patch.frequency ?? current.frequency,
    announcementChannelId: patch.announcementChannelId ?? current.announcementChannelId,
    frozen: patch.frozen ?? current.frozen
  };
  const problem = (0, import_shared.lotteryBlocked)(next);
  if (problem !== null) return { problem: (0, import_problemText.problemText)(problem) };
  const rescheduled = patch.frequency !== void 0 && patch.frequency !== current.frequency;
  const nextDrawTime = rescheduled || current.nextDrawAt === null ? nextDraw(next.frequency) : new Date(current.nextDrawAt);
  await (0, import_lotteryRepository.saveLottery)(guildId, {
    isActive: true,
    isFrozen: next.frozen,
    entryFee: next.entryFee,
    basePrizePool: next.basePrizePool,
    maxWinners: next.maxWinners,
    frequency: next.frequency,
    announcementChannelId: next.announcementChannelId ?? "",
    nextDrawTime,
    lastModifiedBy: actorId
  });
  return { settings: { ...next, enabled: true, nextDrawAt: nextDrawTime.toISOString() } };
}
function nextDraw(frequency, from = Date.now()) {
  return new Date(from + (0, import_lotteryRepository.intervalFor)(frequency));
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  applyLottery,
  normaliseLottery,
  readLottery
});
//# sourceMappingURL=lotteryActions.util.js.map