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
var rouletteRound_util_exports = {};
__export(rouletteRound_util_exports, {
  parseNumbers: () => parseNumbers,
  roundResults: () => roundResults,
  roundView: () => roundView,
  staked: () => staked
});
module.exports = __toCommonJS(rouletteRound_util_exports);
var import_roulette = require("./roulette.util.js");
function roundView(record, history = []) {
  const players = Object.entries(record.players).sort(([, a], [, b]) => a.joinedAt - b.joinedAt).map(([userId, seat], index) => ({
    userId,
    name: seat.name,
    seat: index,
    chip: seat.chip ?? record.chip,
    bets: seat.bets.flatMap((stored) => {
      const bet = (0, import_roulette.spotFromKey)(stored.spot);
      return bet === null ? [] : [{ bet, amount: stored.amount }];
    })
  }));
  return {
    id: String(record._id),
    hostId: record.hostId,
    hostName: record.hostName ?? "",
    private: record.private === true,
    chip: record.chip,
    closesAt: record.closesAt === null ? null : new Date(record.closesAt).getTime(),
    pocket: record.pocket,
    players,
    history
  };
}
function staked(player) {
  return player.bets.reduce((sum, placed) => sum + placed.amount, 0);
}
function roundResults(view, pocket) {
  return view.players.filter((player) => player.bets.length > 0).map((player) => ({
    player,
    staked: staked(player),
    returned: player.bets.filter((placed) => (0, import_roulette.betWins)(placed.bet, pocket)).reduce((sum, placed) => sum + placed.amount * (0, import_roulette.rouletteReturn)(placed.bet.kind), 0)
  }));
}
function parseNumbers(raw) {
  const parts = raw.split(/[\s,;/]+|\band\b/i).filter((part) => part !== "");
  if (parts.length === 0) return null;
  const numbers = [];
  for (const part of parts) {
    if (!/^\d{1,2}$/.test(part)) return null;
    const number = Number.parseInt(part, 10);
    if (number > 36) return null;
    if (!numbers.includes(number)) numbers.push(number);
  }
  return numbers;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  parseNumbers,
  roundResults,
  roundView,
  staked
});
//# sourceMappingURL=rouletteRound.util.js.map