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
var instantGames_util_exports = {};
__export(instantGames_util_exports, {
  coinflipOutcome: () => coinflipOutcome,
  diceOutcome: () => diceOutcome,
  isInstantGame: () => isInstantGame,
  outcomeFor: () => outcomeFor,
  slotsOutcome: () => slotsOutcome
});
module.exports = __toCommonJS(instantGames_util_exports);
var import_node_crypto = require("node:crypto");
var import_chanceArt = require("../canvas/chanceArt.util.js");
var import_slotMachine = require("../canvas/slotMachine.util.js");
var import_chance = require("./chance.util.js");
var import_slots = require("./slots.util.js");
const SYMBOL_NAMES = {
  cherry: "Cherry",
  lemon: "Lemon",
  bell: "Bell",
  bar: "BAR",
  star: "Star",
  seven: "Seven",
  diamond: "Diamond"
};
function slotsOutcome(stake, roll = import_node_crypto.randomInt) {
  const reels = (0, import_slots.spinSlots)(roll);
  const multiple = (0, import_slots.slotsReturn)(reels);
  return {
    game: "slots",
    betLine: "One line",
    returned: stake * multiple,
    result: multiple > 0 ? `${reels.map((symbol) => SYMBOL_NAMES[symbol]).join(" \xB7 ")} pays **${multiple}\xD7**.` : `${reels.map((symbol) => SYMBOL_NAMES[symbol]).join(" \xB7 ")} pays nothing.`,
    again: "line",
    file: "slots",
    animate: () => (0, import_slotMachine.slotsSpin)(reels),
    still: () => (0, import_slotMachine.slotsStill)(reels)
  };
}
function coinflipOutcome(call, stake, roll = import_node_crypto.randomInt) {
  const landed = (0, import_chance.flipCoin)(roll);
  return {
    game: "coinflip",
    betLine: call === "heads" ? "Heads" : "Tails",
    returned: landed === call ? Math.floor(stake * import_chance.COINFLIP_RETURN) : 0,
    result: `The coin landed on **${landed}**.`,
    again: call,
    file: "coinflip",
    animate: () => (0, import_chanceArt.coinToss)(landed),
    still: () => (0, import_chanceArt.coinStill)(landed)
  };
}
function diceOutcome(bet, stake, roll = import_node_crypto.randomInt) {
  const dice = (0, import_chance.rollDice)(roll);
  return {
    game: "dice",
    betLine: import_chance.DICE_BET_LABELS[bet],
    returned: (0, import_chance.diceWins)(bet, dice) ? stake * import_chance.DICE_RETURNS[bet] : 0,
    result: `The dice show **${dice[0]}** and **${dice[1]}**, for **${dice[0] + dice[1]}**.`,
    again: bet,
    file: "dice",
    animate: () => (0, import_chanceArt.diceRoll)(dice),
    still: () => (0, import_chanceArt.diceStill)(dice)
  };
}
function outcomeFor(game, again, stake, roll = import_node_crypto.randomInt) {
  switch (game) {
    case "slots":
      return again === "line" ? slotsOutcome(stake, roll) : null;
    case "coinflip":
      return again === "heads" || again === "tails" ? coinflipOutcome(again, stake, roll) : null;
    case "dice":
      return again === "under" || again === "seven" || again === "over" ? diceOutcome(again, stake, roll) : null;
  }
}
function isInstantGame(game) {
  return game === "slots" || game === "coinflip" || game === "dice";
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  coinflipOutcome,
  diceOutcome,
  isInstantGame,
  outcomeFor,
  slotsOutcome
});
//# sourceMappingURL=instantGames.util.js.map