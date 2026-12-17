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
var guessThePokemon_command_exports = {};
__export(guessThePokemon_command_exports, {
  default: () => guessThePokemon_command_default
});
module.exports = __toCommonJS(guessThePokemon_command_exports);
var import_node_crypto = require("node:crypto");
var import_zod = require("zod");
var import_command = require("../../../core/command.js");
var import_discord = require("../../../lib/discord/index.js");
var import_format = require("../../../lib/format/index.js");
var import_infra = require("../../../lib/infra/index.js");
const speciesSchema = import_zod.z.object({
  name: import_zod.z.string(),
  sprites: import_zod.z.object({
    other: import_zod.z.object({ "official-artwork": import_zod.z.object({ front_default: import_zod.z.string().nullable() }) }).optional(),
    front_default: import_zod.z.string().nullable()
  })
});
const MAX_DEX = 1025;
var guessThePokemon_command_default = (0, import_command.defineCommand)({
  name: "guess-the-pokemon",
  description: "Guess the Pok\xE9mon from its artwork.",
  category: "games",
  guildOnly: true,
  cooldown: 15e3,
  async run(interaction) {
    const channel = (0, import_command.inTextChannel)(interaction);
    await interaction.deferReply();
    const species = await (0, import_infra.fetchJson)(
      "pokeapi",
      `https://pokeapi.co/api/v2/pokemon/${(0, import_node_crypto.randomInt)(1, MAX_DEX + 1)}`,
      speciesSchema
    );
    const artwork = species.sprites.other?.["official-artwork"].front_default ?? species.sprites.front_default;
    await (0, import_discord.reply)(interaction, {
      embeds: [
        (0, import_discord.embed)({
          category: "games",
          title: "Who's that Pok\xE9mon?",
          description: "You have 30 seconds to guess.",
          ...artwork !== null ? { image: artwork } : {}
        })
      ]
    });
    const collected = await channel.awaitMessages({
      filter: (message) => message.content.trim().toLowerCase() === species.name.toLowerCase(),
      max: 1,
      time: 3e4
    }).catch(() => null);
    const winner = collected?.first();
    await interaction.followUp({
      embeds: [
        (0, import_discord.embed)({
          category: "games",
          title: winner ? "Correct" : "Time is up",
          description: winner ? `${winner.author} guessed it \u2014 it was **${(0, import_format.titleCase)(species.name)}**.` : `Nobody guessed it. It was **${(0, import_format.titleCase)(species.name)}**.`
        })
      ]
    });
  }
});
//# sourceMappingURL=guessThePokemon.command.js.map