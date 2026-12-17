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
var casino_constants_exports = {};
__export(casino_constants_exports, {
  CASINO_COMMAND: () => CASINO_COMMAND,
  CASINO_ID: () => CASINO_ID,
  CASINO_SETTINGS_ID: () => CASINO_SETTINGS_ID,
  CASINO_SETTINGS_SUBCOMMAND: () => CASINO_SETTINGS_SUBCOMMAND,
  CASINO_STATS_SUBCOMMAND: () => CASINO_STATS_SUBCOMMAND,
  CASINO_TIMING: () => CASINO_TIMING,
  ROULETTE_ID: () => ROULETTE_ID,
  ROULETTE_ROUND: () => ROULETTE_ROUND,
  SEAT_COLOURS: () => SEAT_COLOURS
});
module.exports = __toCommonJS(casino_constants_exports);
var import_constants = require("../../config/constants.js");
const CASINO_ID = "casino";
const CASINO_SETTINGS_ID = "casinoset";
const CASINO_SETTINGS_SUBCOMMAND = "settings";
const CASINO_STATS_SUBCOMMAND = "stats";
const CASINO_TIMING = {
  /** A card hand nobody touches for this long is played out for them and paid. */
  handIdleMs: 10 * import_constants.MINUTE_MS,
  sweepEveryMs: import_constants.MINUTE_MS,
  /** How long after an animation starts the message swaps it for the settled picture. */
  revealMarginMs: 1500
};
const CASINO_COMMAND = "casino";
const ROULETTE_ROUND = {
  bettingMs: 30 * import_constants.SECOND_MS,
  maxBets: 10,
  history: 5,
  /** What a chip is worth when a table opens, kept within the server's own bet limits. */
  defaultChip: 100,
  /** The chip sizes offered as buttons; Other… takes any amount. */
  chips: [100, 500, 1e3, 2500, 5e3],
  /** A round still open this long past its close lost its timer to a restart, and the sweep spins it. */
  overdueMs: 30 * import_constants.SECOND_MS,
  /** A round is removed this long after it was opened or last due, whichever is later. */
  keepMs: import_constants.DAY_MS
};
const ROULETTE_ID = "roulette";
const SEAT_COLOURS = [
  { fill: "#2f6fdc", emoji: "\u{1F535}" },
  { fill: "#1f9d55", emoji: "\u{1F7E2}" },
  { fill: "#8e44ad", emoji: "\u{1F7E3}" },
  { fill: "#e67e22", emoji: "\u{1F7E0}" },
  { fill: "#f1c40f", emoji: "\u{1F7E1}" },
  { fill: "#8d5a3b", emoji: "\u{1F7E4}" },
  { fill: "#ecf0f1", emoji: "\u26AA" }
];
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  CASINO_COMMAND,
  CASINO_ID,
  CASINO_SETTINGS_ID,
  CASINO_SETTINGS_SUBCOMMAND,
  CASINO_STATS_SUBCOMMAND,
  CASINO_TIMING,
  ROULETTE_ID,
  ROULETTE_ROUND,
  SEAT_COLOURS
});
//# sourceMappingURL=casino.constants.js.map