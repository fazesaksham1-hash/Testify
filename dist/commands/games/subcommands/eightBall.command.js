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
var eightBall_command_exports = {};
__export(eightBall_command_exports, {
  default: () => eightBall_command_default
});
module.exports = __toCommonJS(eightBall_command_exports);
var import_node_crypto = require("node:crypto");
var import_command = require("../../../core/command.js");
var import_discord = require("../../../lib/discord/index.js");
var import_format = require("../../../lib/format/index.js");
const ANSWERS = [
  "It is certain.",
  "Without a doubt.",
  "You may rely on it.",
  "Most likely.",
  "Signs point to yes.",
  "Ask again later.",
  "Better not tell you now.",
  "Cannot predict now.",
  "Do not count on it.",
  "My reply is no.",
  "Very doubtful.",
  "Absolutely not."
];
var eightBall_command_default = (0, import_command.defineCommand)({
  name: "8ball",
  description: "Asks the magic eight ball.",
  category: "games",
  options: [{ name: "question", description: "What you want to know.", type: "string", required: true }],
  async run(interaction) {
    await (0, import_discord.reply)(interaction, {
      embeds: [
        (0, import_discord.embed)({
          category: "games",
          title: "\u{1F3B1} Magic eight ball",
          fields: [
            { name: "Question", value: (0, import_format.truncate)(interaction.options.getString("question", true), 500) },
            { name: "Answer", value: ANSWERS[(0, import_node_crypto.randomInt)(ANSWERS.length)] ?? ANSWERS[0] }
          ]
        })
      ]
    });
  }
});
//# sourceMappingURL=eightBall.command.js.map