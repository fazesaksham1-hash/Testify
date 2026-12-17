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
var dadJoke_command_exports = {};
__export(dadJoke_command_exports, {
  default: () => dadJoke_command_default
});
module.exports = __toCommonJS(dadJoke_command_exports);
var import_zod = require("zod");
var import_brand = require("../../../core/brand.js");
var import_command = require("../../../core/command.js");
var import_discord = require("../../../lib/discord/index.js");
var import_infra = require("../../../lib/infra/index.js");
const jokeSchema = import_zod.z.object({ id: import_zod.z.string(), joke: import_zod.z.string() });
var dadJoke_command_default = (0, import_command.defineCommand)({
  name: "dad-joke",
  description: "Fetches a random dad joke.",
  category: "fun",
  cooldown: 5e3,
  async run(interaction) {
    await interaction.deferReply();
    const joke = await (0, import_infra.fetchJson)("icanhazdadjoke", "https://icanhazdadjoke.com/", jokeSchema, {
      headers: { Accept: "application/json", "User-Agent": `${(0, import_brand.botName)()} Discord bot` }
    });
    await (0, import_discord.reply)(interaction, {
      embeds: [
        (0, import_discord.embed)({
          category: "fun",
          title: "Dad joke",
          description: `> ${joke.joke}`,
          footer: `Joke ID: ${joke.id}`
        })
      ]
    });
  }
});
//# sourceMappingURL=dadJoke.command.js.map