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
var casinoStatsRepository_exports = {};
__export(casinoStatsRepository_exports, {
  purgeCasinoStats: () => purgeCasinoStats,
  readCasinoStats: () => readCasinoStats,
  recordCasinoPlays: () => recordCasinoPlays
});
module.exports = __toCommonJS(casinoStatsRepository_exports);
var import_casinoStats = require("../models/casinoStats.schema.js");
async function recordCasinoPlays(plays) {
  if (plays.length === 0) return;
  await import_casinoStats.CasinoStats.bulkWrite(
    plays.map((play) => {
      const profit = play.returned - play.staked;
      return {
        updateOne: {
          filter: { guildId: play.guildId, game: play.game, userId: play.userId },
          update: {
            $inc: {
              plays: 1,
              wagered: play.staked,
              returned: play.returned,
              wins: profit > 0 ? 1 : 0,
              losses: profit < 0 ? 1 : 0,
              pushes: profit === 0 ? 1 : 0
            },
            $max: { biggestWin: Math.max(0, profit), biggestBet: play.staked }
          },
          upsert: true
        }
      };
    }),
    { ordered: false }
  );
}
const SUMS = {
  plays: { $sum: "$plays" },
  wagered: { $sum: "$wagered" },
  returned: { $sum: "$returned" },
  wins: { $sum: "$wins" },
  losses: { $sum: "$losses" },
  pushes: { $sum: "$pushes" }
};
const NO_ID = { _id: 0 };
function standout(field) {
  return [
    { $match: { [field]: { $gt: 0 } } },
    { $sort: { [field]: -1, updatedAt: 1 } },
    { $limit: 1 },
    { $project: { ...NO_ID, userId: 1, game: 1, amount: `$${field}` } }
  ];
}
function netRanking(order) {
  return [
    { $group: { _id: "$userId", amount: { $sum: { $subtract: ["$returned", "$wagered"] } } } },
    { $match: { amount: order === -1 ? { $gt: 0 } : { $lt: 0 } } },
    { $sort: { amount: order, _id: 1 } },
    { $limit: 1 },
    { $project: { ...NO_ID, userId: "$_id", amount: 1 } }
  ];
}
async function readCasinoStats(guildId, game, userId) {
  const [result] = await import_casinoStats.CasinoStats.aggregate([
    { $match: { guildId, ...game === null ? {} : { game } } },
    {
      $facet: {
        totals: [
          { $group: { _id: null, ...SUMS, players: { $addToSet: "$userId" }, since: { $min: "$createdAt" } } },
          { $project: NO_ID }
        ],
        byGame: [
          { $group: { _id: "$game", ...SUMS } },
          { $sort: { wagered: -1, _id: 1 } },
          { $set: { game: "$_id" } },
          { $project: NO_ID }
        ],
        biggestWin: standout("biggestWin"),
        biggestBet: standout("biggestBet"),
        topWinner: netRanking(-1),
        topLoser: netRanking(1),
        mine: [{ $match: { userId } }, { $group: { _id: null, ...SUMS } }, { $project: NO_ID }]
      }
    }
  ]).exec();
  const totals = result?.totals[0];
  return {
    totals: totals === void 0 ? { plays: 0, wagered: 0, returned: 0, wins: 0, losses: 0, pushes: 0, players: 0, since: null } : { ...totals, players: totals.players.length },
    byGame: result?.byGame ?? [],
    biggestWin: result?.biggestWin[0] ?? null,
    biggestBet: result?.biggestBet[0] ?? null,
    topWinner: result?.topWinner[0] ?? null,
    topLoser: result?.topLoser[0] ?? null,
    mine: result?.mine[0] ?? null
  };
}
async function purgeCasinoStats(guildId) {
  await import_casinoStats.CasinoStats.deleteMany({ guildId }).exec();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  purgeCasinoStats,
  readCasinoStats,
  recordCasinoPlays
});
//# sourceMappingURL=casinoStatsRepository.js.map