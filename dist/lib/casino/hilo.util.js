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
var hilo_util_exports = {};
__export(hilo_util_exports, {
  HILO_EDGE: () => HILO_EDGE,
  HILO_MAX_MULTIPLIER: () => HILO_MAX_MULTIPLIER,
  guessHiLo: () => guessHiLo,
  hiloChance: () => hiloChance,
  hiloPayout: () => hiloPayout,
  hiloStep: () => hiloStep,
  startHiLo: () => startHiLo
});
module.exports = __toCommonJS(hilo_util_exports);
var import_node_crypto = require("node:crypto");
var import_cards = require("./cards.util.js");
const HILO_EDGE = 0.97;
const HILO_MAX_MULTIPLIER = 1e3;
function cardValue(card) {
  if (card.rank === "A") return 14;
  if (card.rank === "K") return 13;
  if (card.rank === "Q") return 12;
  if (card.rank === "J") return 11;
  return Number.parseInt(card.rank, 10);
}
function hiloChance(card, guess) {
  const value = cardValue(card);
  return guess === "higher" ? (14 - value) / 13 : (value - 2) / 13;
}
function hiloStep(card, guess) {
  const chance = hiloChance(card, guess);
  if (chance === 0) return null;
  return Math.floor(HILO_EDGE / chance * 100) / 100;
}
function startHiLo(roll = import_node_crypto.randomInt) {
  return { current: (0, import_cards.randomCard)(roll), history: [], multiplier: 1, rounds: 0 };
}
function guessHiLo(state, guess, roll = import_node_crypto.randomInt) {
  const step = hiloStep(state.current, guess);
  if (step === null) throw new Error(`Guessing ${guess} on ${state.current.rank} can never win`);
  const next = (0, import_cards.randomCard)(roll);
  const difference = cardValue(next) - cardValue(state.current);
  const won = guess === "higher" ? difference > 0 : difference < 0;
  return {
    won,
    state: {
      current: next,
      history: [...state.history, state.current],
      multiplier: won ? Math.min(HILO_MAX_MULTIPLIER, Math.floor(state.multiplier * step * 100) / 100) : 0,
      rounds: state.rounds + 1
    }
  };
}
function hiloPayout(state, stake) {
  return Math.floor(stake * state.multiplier);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  HILO_EDGE,
  HILO_MAX_MULTIPLIER,
  guessHiLo,
  hiloChance,
  hiloPayout,
  hiloStep,
  startHiLo
});
//# sourceMappingURL=hilo.util.js.map