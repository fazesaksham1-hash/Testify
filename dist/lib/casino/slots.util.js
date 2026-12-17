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
var slots_util_exports = {};
__export(slots_util_exports, {
  SLOT_PAYTABLE: () => SLOT_PAYTABLE,
  SLOT_SYMBOLS: () => SLOT_SYMBOLS,
  TWO_CHERRIES: () => TWO_CHERRIES,
  slotsReturn: () => slotsReturn,
  slotsReturnToPlayer: () => slotsReturnToPlayer,
  spinSlots: () => spinSlots
});
module.exports = __toCommonJS(slots_util_exports);
var import_node_crypto = require("node:crypto");
const SLOT_WEIGHTS = {
  cherry: 7,
  lemon: 6,
  bell: 5,
  bar: 4,
  star: 3,
  seven: 2,
  diamond: 1
};
const SLOT_SYMBOLS = Object.keys(SLOT_WEIGHTS);
const SLOT_PAYTABLE = {
  diamond: 500,
  seven: 120,
  star: 60,
  bar: 30,
  bell: 15,
  lemon: 10,
  cherry: 8
};
const TWO_CHERRIES = 3;
const STRIP_LENGTH = SLOT_SYMBOLS.reduce((total, symbol) => total + SLOT_WEIGHTS[symbol], 0);
function landOn(position) {
  let remaining = position;
  for (const symbol of SLOT_SYMBOLS) {
    remaining -= SLOT_WEIGHTS[symbol];
    if (remaining < 0) return symbol;
  }
  throw new Error(`No slot symbol at position ${position}`);
}
function spinSlots(roll = import_node_crypto.randomInt) {
  return [landOn(roll(STRIP_LENGTH)), landOn(roll(STRIP_LENGTH)), landOn(roll(STRIP_LENGTH))];
}
function slotsReturn(reels) {
  const [first, second, third] = reels;
  if (first === second && second === third) return SLOT_PAYTABLE[first];
  return reels.filter((symbol) => symbol === "cherry").length === 2 ? TWO_CHERRIES : 0;
}
function slotsReturnToPlayer() {
  let total = 0;
  for (const first of SLOT_SYMBOLS) {
    for (const second of SLOT_SYMBOLS) {
      for (const third of SLOT_SYMBOLS) {
        const chance = SLOT_WEIGHTS[first] * SLOT_WEIGHTS[second] * SLOT_WEIGHTS[third] / STRIP_LENGTH ** 3;
        total += chance * slotsReturn([first, second, third]);
      }
    }
  }
  return total;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  SLOT_PAYTABLE,
  SLOT_SYMBOLS,
  TWO_CHERRIES,
  slotsReturn,
  slotsReturnToPlayer,
  spinSlots
});
//# sourceMappingURL=slots.util.js.map