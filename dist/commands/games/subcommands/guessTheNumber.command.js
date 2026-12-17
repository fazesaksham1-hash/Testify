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
var guessTheNumber_command_exports = {};
__export(guessTheNumber_command_exports, {
  default: () => guessTheNumber_command_default
});
module.exports = __toCommonJS(guessTheNumber_command_exports);
var import_node_crypto = require("node:crypto");
var import_command = require("../../../core/command.js");
var import_discord = require("../../../lib/discord/index.js");
var guessTheNumber_command_default = (0, import_command.defineCommand)({
  name: "guess-the-number",
  description: "Guess the number the bot is thinking of.",
  category: "games",
  guildOnly: true,
  cooldown: 1e4,
  options: [{ name: "maximum", description: "The highest possible number.", type: "integer", min: 10, max: 1e3 }],
  async run(interaction) {
    const channel = (0, import_command.inTextChannel)(interaction);
    const maximum = interaction.options.getInteger("maximum") ?? 100;
    const target = (0, import_node_crypto.randomInt)(1, maximum + 1);
    await (0, import_discord.reply)(interaction, {
      embeds: [
        (0, import_discord.embed)({
          category: "games",
          title: "Guess the number",
          description: `I am thinking of a number between **1** and **${maximum}**. You have 60 seconds and six guesses.`
        })
      ]
    });
    const collector = channel.createMessageCollector({
      filter: (message) => !message.author.bot && /^\d{1,4}$/.test(message.content.trim()),
      time: 6e4,
      max: 6
    });
    await new Promise((resolve) => {
      collector.on("collect", (message) => {
        const guess = Number.parseInt(message.content.trim(), 10);
        if (guess === target) {
          collector.stop("won");
          void message.reply({
            embeds: [
              (0, import_discord.embed)({
                category: "games",
                title: "Correct",
                description: `${message.author} got it \u2014 the number was **${target}**.`
              })
            ]
          });
          return;
        }
        void message.react(guess < target ? "\u2B06\uFE0F" : "\u2B07\uFE0F").catch(() => null);
      });
      collector.on("end", (_collected, reason) => {
        if (reason !== "won" && channel.isSendable()) {
          void channel.send({
            embeds: [
              (0, import_discord.embed)({
                category: "games",
                title: "Game over",
                description: `Nobody guessed it. The number was **${target}**.`
              })
            ]
          });
        }
        resolve();
      });
    });
  }
});
//# sourceMappingURL=guessTheNumber.command.js.map