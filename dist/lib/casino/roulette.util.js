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
var roulette_util_exports = {};
__export(roulette_util_exports, {
  ROULETTE_BETS: () => ROULETTE_BETS,
  ROULETTE_SPOTS: () => ROULETTE_SPOTS,
  WHEEL_ORDER: () => WHEEL_ORDER,
  betWins: () => betWins,
  pocketColour: () => pocketColour,
  rouletteReturn: () => rouletteReturn,
  spinRoulette: () => spinRoulette,
  spotFromKey: () => spotFromKey,
  spotKey: () => spotKey
});
module.exports = __toCommonJS(roulette_util_exports);
var import_node_crypto = require("node:crypto");
const WHEEL_ORDER = [
  0,
  32,
  15,
  19,
  4,
  21,
  2,
  25,
  17,
  34,
  6,
  27,
  13,
  36,
  11,
  30,
  8,
  23,
  10,
  5,
  24,
  16,
  33,
  1,
  20,
  14,
  31,
  9,
  22,
  18,
  29,
  7,
  28,
  12,
  35,
  3,
  26
];
const RED = /* @__PURE__ */ new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
const ROULETTE_BETS = [
  "red",
  "black",
  "odd",
  "even",
  "low",
  "high",
  "dozen1",
  "dozen2",
  "dozen3",
  "column1",
  "column2",
  "column3",
  "number"
];
function pocketColour(pocket) {
  if (pocket === 0) return "green";
  return RED.has(pocket) ? "red" : "black";
}
function betWins(bet, pocket) {
  if (bet.kind === "number") return bet.number === pocket;
  if (pocket === 0) return false;
  switch (bet.kind) {
    case "red":
      return RED.has(pocket);
    case "black":
      return !RED.has(pocket);
    case "odd":
      return pocket % 2 === 1;
    case "even":
      return pocket % 2 === 0;
    case "low":
      return pocket <= 18;
    case "high":
      return pocket >= 19;
    case "dozen1":
      return pocket <= 12;
    case "dozen2":
      return pocket >= 13 && pocket <= 24;
    case "dozen3":
      return pocket >= 25;
    case "column1":
      return pocket % 3 === 1;
    case "column2":
      return pocket % 3 === 2;
    case "column3":
      return pocket % 3 === 0;
  }
}
function rouletteReturn(kind) {
  if (kind === "number") return 36;
  if (kind.startsWith("dozen") || kind.startsWith("column")) return 3;
  return 2;
}
function spinRoulette(roll = import_node_crypto.randomInt) {
  return WHEEL_ORDER[roll(WHEEL_ORDER.length)];
}
const ROULETTE_SPOTS = [
  ...Array.from({ length: 37 }, (_, number) => ({ kind: "number", number })),
  ...ROULETTE_BETS.filter((kind) => kind !== "number").map((kind) => ({ kind }))
];
function spotKey(bet) {
  return bet.kind === "number" ? `n${String(bet.number ?? 0)}` : bet.kind;
}
function spotFromKey(key) {
  return ROULETTE_SPOTS.find((spot) => spotKey(spot) === key) ?? null;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ROULETTE_BETS,
  ROULETTE_SPOTS,
  WHEEL_ORDER,
  betWins,
  pocketColour,
  rouletteReturn,
  spinRoulette,
  spotFromKey,
  spotKey
});
//# sourceMappingURL=roulette.util.js.map