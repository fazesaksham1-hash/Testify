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
var hack_command_exports = {};
__export(hack_command_exports, {
  default: () => hack_command_default
});
module.exports = __toCommonJS(hack_command_exports);
var import_promises = require("node:timers/promises");
var import_command = require("../../../core/command.js");
var import_errors = require("../../../core/errors.js");
var import_discord = require("../../../lib/discord/index.js");
var import_games = require("../../../lib/games/index.js");
const STAGE_MS = 1500;
var hack_command_default = (0, import_command.defineCommand)({
  name: "hack",
  description: "Pretends to hack the mentioned user. It is entirely fake.",
  category: "fun",
  guildOnly: true,
  cooldown: 3e4,
  options: [{ name: "user", description: "The user to 'hack'.", type: "user", required: true }],
  async run(interaction, client) {
    const target = interaction.options.getUser("user", true);
    if (target.id === client.user?.id) throw new import_errors.UserFacingError("Nice try. I already know all my own passwords.");
    if (target.bot) throw new import_errors.UserFacingError("Bots have nothing worth hacking. Pick a person.");
    const self = target.id === interaction.user.id;
    const name = target.username;
    await (0, import_discord.reply)(interaction, {
      content: self ? `Hacking yourself, **${name}**? Bold. Starting\u2026` : `Starting the process on **${name}**\u2026`
    });
    for (const [index, stage] of import_games.HACK_STAGES.entries()) {
      await (0, import_promises.setTimeout)(STAGE_MS);
      await interaction.editReply({ content: `${stage}
${(0, import_games.hackProgress)(index + 1, import_games.HACK_STAGES.length)}` });
    }
    await (0, import_promises.setTimeout)(STAGE_MS);
    const result = (0, import_discord.embed)({
      category: "fun",
      title: `${name}\u2019s \u201Cdata\u201D`,
      description: "None of this is real. It is a joke command.",
      fields: (0, import_games.hackFields)(name, (0, import_games.hackData)()),
      thumbnail: target.displayAvatarURL(),
      footer: `Requested by ${interaction.user.username}`
    });
    await interaction.editReply({ content: "\u2705 Mission complete.", embeds: [result] });
  }
});
//# sourceMappingURL=hack.command.js.map