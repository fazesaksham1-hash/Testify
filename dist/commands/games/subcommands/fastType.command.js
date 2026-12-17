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
var fastType_command_exports = {};
__export(fastType_command_exports, {
  default: () => fastType_command_default
});
module.exports = __toCommonJS(fastType_command_exports);
var import_node_crypto = require("node:crypto");
var import_command = require("../../../core/command.js");
var import_discord = require("../../../lib/discord/index.js");
const SENTENCES = [
  "The quick brown fox jumps over the lazy dog near the riverbank",
  "Typing quickly is far easier than typing accurately under pressure",
  "A well written command is worth a thousand lines of clever code",
  "Every bug you fix today is a support ticket you never receive",
  "Consistency in a codebase beats brilliance in any single file",
  "Reading code carefully is the fastest way to write it correctly"
];
function obfuscate(sentence) {
  return sentence.split("").join("\u200B");
}
var fastType_command_default = (0, import_command.defineCommand)({
  name: "fast-type",
  description: "Race to type a sentence correctly.",
  category: "games",
  guildOnly: true,
  cooldown: 15e3,
  async run(interaction) {
    const channel = (0, import_command.inTextChannel)(interaction);
    const sentence = SENTENCES[(0, import_node_crypto.randomInt)(SENTENCES.length)] ?? SENTENCES[0];
    await (0, import_discord.reply)(interaction, {
      embeds: [
        (0, import_discord.embed)({
          category: "games",
          title: "Fast type",
          description: `Type this sentence exactly. You have 60 seconds.

> ${obfuscate(sentence)}`
        })
      ]
    });
    const startedAt = Date.now();
    const collected = await channel.awaitMessages({
      filter: (message) => message.content.trim().toLowerCase() === sentence.toLowerCase(),
      max: 1,
      time: 6e4
    }).catch(() => null);
    const winner = collected?.first();
    if (!winner) {
      await interaction.followUp({
        embeds: [(0, import_discord.embed)({ category: "games", title: "Time is up", description: "Nobody managed it." })]
      });
      return;
    }
    const seconds = (Date.now() - startedAt) / 1e3;
    const wpm = Math.round(sentence.split(" ").length / seconds * 60);
    await interaction.followUp({
      embeds: [
        (0, import_discord.embed)({
          category: "games",
          title: "We have a winner",
          description: `${winner.author} finished in **${seconds.toFixed(2)}s** \u2014 about **${wpm} WPM**.`
        })
      ]
    });
  }
});
//# sourceMappingURL=fastType.command.js.map