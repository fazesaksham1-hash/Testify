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
var cards_util_exports = {};
__export(cards_util_exports, {
  RANKS: () => RANKS,
  SUITS: () => SUITS,
  cardLabel: () => cardLabel,
  draw: () => draw,
  isRed: () => isRed,
  randomCard: () => randomCard,
  shuffledDeck: () => shuffledDeck
});
module.exports = __toCommonJS(cards_util_exports);
var import_node_crypto = require("node:crypto");
const SUITS = ["spades", "hearts", "diamonds", "clubs"];
const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const SUIT_GLYPHS = { spades: "\u2660", hearts: "\u2665", diamonds: "\u2666", clubs: "\u2663" };
function isRed(card) {
  return card.suit === "hearts" || card.suit === "diamonds";
}
function cardLabel(card) {
  return `${card.rank}${SUIT_GLYPHS[card.suit]}`;
}
function shuffledDeck(roll = import_node_crypto.randomInt) {
  const deck = SUITS.flatMap((suit) => RANKS.map((rank) => ({ rank, suit })));
  for (let index = deck.length - 1; index > 0; index -= 1) {
    const swap = roll(index + 1);
    [deck[index], deck[swap]] = [deck[swap], deck[index]];
  }
  return deck;
}
function draw(deck) {
  const card = deck.pop();
  if (card === void 0) throw new Error("The deck ran out of cards");
  return card;
}
function randomCard(roll = import_node_crypto.randomInt) {
  return { rank: RANKS[roll(RANKS.length)], suit: SUITS[roll(SUITS.length)] };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  RANKS,
  SUITS,
  cardLabel,
  draw,
  isRed,
  randomCard,
  shuffledDeck
});
//# sourceMappingURL=cards.util.js.map