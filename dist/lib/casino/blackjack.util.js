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
var blackjack_util_exports = {};
__export(blackjack_util_exports, {
  applyBlackjack: () => applyBlackjack,
  blackjackReturn: () => blackjackReturn,
  canDouble: () => canDouble,
  dealBlackjack: () => dealBlackjack,
  finishBlackjack: () => finishBlackjack,
  handValue: () => handValue,
  openingVerdict: () => openingVerdict
});
module.exports = __toCommonJS(blackjack_util_exports);
var import_node_crypto = require("node:crypto");
var import_cards = require("./cards.util.js");
function handValue(hand) {
  let total = 0;
  let aces = 0;
  for (const card of hand) {
    if (card.rank === "A") {
      aces += 1;
      total += 11;
    } else if (card.rank === "K" || card.rank === "Q" || card.rank === "J") {
      total += 10;
    } else {
      total += Number.parseInt(card.rank, 10);
    }
  }
  while (total > 21 && aces > 0) {
    total -= 10;
    aces -= 1;
  }
  return total;
}
function isBlackjack(hand) {
  return hand.length === 2 && handValue(hand) === 21;
}
function dealBlackjack(roll = import_node_crypto.randomInt) {
  const deck = (0, import_cards.shuffledDeck)(roll);
  const player = [(0, import_cards.draw)(deck)];
  const dealer = [(0, import_cards.draw)(deck)];
  player.push((0, import_cards.draw)(deck));
  dealer.push((0, import_cards.draw)(deck));
  return { deck, player, dealer, doubled: false };
}
function openingVerdict(state) {
  const player = isBlackjack(state.player);
  const dealer = isBlackjack(state.dealer);
  if (player && dealer) return "push";
  if (player) return "blackjack";
  if (dealer) return "dealer-blackjack";
  return null;
}
function canDouble(state) {
  return state.player.length === 2 && !state.doubled;
}
function applyBlackjack(state, action) {
  const next = {
    deck: [...state.deck],
    player: [...state.player],
    dealer: [...state.dealer],
    doubled: state.doubled
  };
  if (action === "stand") return { state: next, done: true };
  if (action === "double") {
    if (!canDouble(state)) throw new Error("A hand can only be doubled on its first two cards");
    next.player.push((0, import_cards.draw)(next.deck));
    next.doubled = true;
    return { state: next, done: true };
  }
  next.player.push((0, import_cards.draw)(next.deck));
  return { state: next, done: handValue(next.player) >= 21 };
}
function finishBlackjack(state) {
  const next = { ...state, deck: [...state.deck], dealer: [...state.dealer] };
  const player = handValue(next.player);
  if (player > 21) return { state: next, verdict: "bust" };
  while (handValue(next.dealer) < 17) next.dealer.push((0, import_cards.draw)(next.deck));
  const dealer = handValue(next.dealer);
  if (dealer > 21 || player > dealer) return { state: next, verdict: "win" };
  if (player === dealer) return { state: next, verdict: "push" };
  return { state: next, verdict: "lose" };
}
function blackjackReturn(verdict, staked) {
  if (verdict === "blackjack") return Math.floor(staked * 2.5);
  if (verdict === "win") return staked * 2;
  if (verdict === "push") return staked;
  return 0;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  applyBlackjack,
  blackjackReturn,
  canDouble,
  dealBlackjack,
  finishBlackjack,
  handValue,
  openingVerdict
});
//# sourceMappingURL=blackjack.util.js.map