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
var rouletteRepository_exports = {};
__export(rouletteRepository_exports, {
  addBets: () => addBets,
  attachRoundMessage: () => attachRoundMessage,
  claimRound: () => claimRound,
  clearBets: () => clearBets,
  findRound: () => findRound,
  finishRound: () => finishRound,
  openRound: () => openRound,
  overdueRounds: () => overdueRounds,
  purgeRounds: () => purgeRounds,
  recentPockets: () => recentPockets,
  setSeatChip: () => setSeatChip,
  startClock: () => startClock
});
module.exports = __toCommonJS(rouletteRepository_exports);
var import_mongoose = require("mongoose");
var import_duplicateKey = require("../duplicateKey.util.js");
var import_rouletteRound = require("../models/rouletteRound.schema.js");
function normalised(round) {
  if (round === null) return null;
  const players = Object.fromEntries(
    Object.entries(round.players).map(([userId, seat]) => [userId, { ...seat, bets: seat.bets ?? [] }])
  );
  return { ...round, players };
}
async function openRound(round) {
  try {
    const created = await import_rouletteRound.RouletteRound.create({ ...round, status: "betting", pocket: null, players: {} });
    return created.toObject();
  } catch (error) {
    if ((0, import_duplicateKey.isDuplicateKey)(error)) return null;
    throw error;
  }
}
async function attachRoundMessage(roundId, messageId) {
  await import_rouletteRound.RouletteRound.updateOne({ _id: roundId }, { $set: { messageId } }).exec();
}
async function findRound(roundId) {
  if (!(0, import_mongoose.isValidObjectId)(roundId)) return null;
  return normalised(await import_rouletteRound.RouletteRound.findById(roundId).lean().exec());
}
async function addBets(roundId, player, bets, maxBets, now) {
  if (!(0, import_mongoose.isValidObjectId)(roundId) || bets.length === 0 || bets.length > maxBets) return null;
  const seat = `players.${player.userId}`;
  const round = await import_rouletteRound.RouletteRound.findOneAndUpdate(
    {
      _id: roundId,
      status: "betting",
      $or: [{ closesAt: null }, { closesAt: { $gt: new Date(now) } }],
      [`${seat}.bets.${String(maxBets - bets.length)}`]: { $exists: false }
    },
    {
      $push: { [`${seat}.bets`]: { $each: bets } },
      $set: { [`${seat}.name`]: player.name },
      $min: { [`${seat}.joinedAt`]: now }
    },
    { returnDocument: "after" }
  ).lean().exec();
  return normalised(round);
}
async function startClock(roundId, closesAt, expiresAt) {
  if (!(0, import_mongoose.isValidObjectId)(roundId)) return false;
  const result = await import_rouletteRound.RouletteRound.updateOne(
    { _id: roundId, status: "betting", closesAt: null },
    { $set: { closesAt, expiresAt } }
  ).exec();
  return result.modifiedCount === 1;
}
async function setSeatChip(roundId, player, chip, now) {
  if (!(0, import_mongoose.isValidObjectId)(roundId)) return null;
  const seat = `players.${player.userId}`;
  const round = await import_rouletteRound.RouletteRound.findOneAndUpdate(
    { _id: roundId, status: "betting" },
    { $set: { [`${seat}.chip`]: chip, [`${seat}.name`]: player.name }, $min: { [`${seat}.joinedAt`]: now } },
    { returnDocument: "after" }
  ).lean().exec();
  return normalised(round);
}
async function clearBets(roundId, userId) {
  if (!(0, import_mongoose.isValidObjectId)(roundId)) return null;
  const round = await import_rouletteRound.RouletteRound.findOneAndUpdate(
    { _id: roundId, status: "betting", [`players.${userId}.bets.0`]: { $exists: true } },
    { $set: { [`players.${userId}.bets`]: [] } },
    { returnDocument: "before" }
  ).lean().exec();
  return normalised(round);
}
async function claimRound(roundId, pocket) {
  if (!(0, import_mongoose.isValidObjectId)(roundId)) return null;
  const round = await import_rouletteRound.RouletteRound.findOneAndUpdate(
    { _id: roundId, status: "betting" },
    { $set: { status: "spinning", pocket } },
    { returnDocument: "after" }
  ).lean().exec();
  return normalised(round);
}
async function finishRound(roundId, spun) {
  await import_rouletteRound.RouletteRound.updateOne(
    { _id: roundId },
    { $set: { status: "settled", ...spun ? {} : { pocket: null } } }
  ).exec();
}
async function recentPockets(guildId, channelId, limit) {
  const rounds = await import_rouletteRound.RouletteRound.find(
    { guildId, channelId, status: "settled", pocket: { $ne: null } },
    { pocket: 1 }
  ).sort({ updatedAt: -1 }).limit(limit).lean().exec();
  return rounds.map((round) => round.pocket);
}
async function overdueRounds(before, limit) {
  const rounds = await import_rouletteRound.RouletteRound.find({ status: "betting", closesAt: { $lte: before } }).sort({ closesAt: 1 }).limit(limit).lean().exec();
  return rounds.flatMap((round) => normalised(round) ?? []);
}
async function purgeRounds(guildId) {
  await import_rouletteRound.RouletteRound.deleteMany({ guildId }).exec();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  addBets,
  attachRoundMessage,
  claimRound,
  clearBets,
  findRound,
  finishRound,
  openRound,
  overdueRounds,
  purgeRounds,
  recentPockets,
  setSeatChip,
  startClock
});
//# sourceMappingURL=rouletteRepository.js.map