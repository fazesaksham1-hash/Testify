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
var rockPaperScissors_command_exports = {};
__export(rockPaperScissors_command_exports, {
  default: () => rockPaperScissors_command_default
});
module.exports = __toCommonJS(rockPaperScissors_command_exports);
var import_node_crypto = require("node:crypto");
var import_command = require("../../../core/command.js");
var import_discord = require("../../../lib/discord/index.js");
const MOVES = ["rock", "paper", "scissors"];
const EMOJI = { rock: "\u{1FAA8}", paper: "\u{1F4C4}", scissors: "\u2702\uFE0F" };
const BEATS = { rock: "scissors", paper: "rock", scissors: "paper" };
var rockPaperScissors_command_default = (0, import_command.defineCommand)({
  name: "rps",
  description: "Plays rock, paper, scissors.",
  category: "games",
  options: [
    {
      name: "move",
      description: "Your move.",
      type: "string",
      required: true,
      choices: MOVES.map((move) => ({ name: move, value: move }))
    }
  ],
  async run(interaction) {
    const yours = MOVES.find((move) => move === interaction.options.getString("move", true)) ?? "rock";
    const mine = MOVES[(0, import_node_crypto.randomInt)(MOVES.length)] ?? "rock";
    const result = yours === mine ? "It is a draw." : BEATS[yours] === mine ? "You win." : "I win.";
    await (0, import_discord.reply)(interaction, {
      embeds: [
        (0, import_discord.embed)({
          category: "games",
          title: "Rock, paper, scissors",
          description: `You chose ${EMOJI[yours]} **${yours}**.
I chose ${EMOJI[mine]} **${mine}**.

**${result}**`
        })
      ]
    });
  }
});
//# sourceMappingURL=rockPaperScissors.command.js.map