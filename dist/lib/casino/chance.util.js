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
var chance_util_exports = {};
__export(chance_util_exports, {
  COINFLIP_RETURN: () => COINFLIP_RETURN,
  DICE_BET_LABELS: () => DICE_BET_LABELS,
  DICE_RETURNS: () => DICE_RETURNS,
  diceWins: () => diceWins,
  flipCoin: () => flipCoin,
  rollDice: () => rollDice
});
module.exports = __toCommonJS(chance_util_exports);
var import_node_crypto = require("node:crypto");
const COINFLIP_RETURN = 1.95;
const DICE_RETURNS = { under: 2, seven: 5, over: 2 };
const DICE_BET_LABELS = {
  under: "Under 7",
  seven: "Exactly 7",
  over: "Over 7"
};
function flipCoin(roll = import_node_crypto.randomInt) {
  return roll(2) === 0 ? "heads" : "tails";
}
function rollDice(roll = import_node_crypto.randomInt) {
  return [roll(6) + 1, roll(6) + 1];
}
function diceWins(bet, dice) {
  const total = dice[0] + dice[1];
  if (bet === "under") return total < 7;
  if (bet === "over") return total > 7;
  return total === 7;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  COINFLIP_RETURN,
  DICE_BET_LABELS,
  DICE_RETURNS,
  diceWins,
  flipCoin,
  rollDice
});
//# sourceMappingURL=chance.util.js.map