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
var afk_command_exports = {};
__export(afk_command_exports, {
  default: () => afk_command_default
});
module.exports = __toCommonJS(afk_command_exports);
var import_constants = require("../../config/constants.js");
var import_command = require("../../core/command.js");
var import_afk = require("../../lib/afk/index.js");
var import_discord = require("../../lib/discord/index.js");
var afk_command_default = (0, import_command.defineCommand)({
  name: import_afk.AFK_COMMAND,
  description: "Tells anybody who mentions you that you are away, until you next speak.",
  category: "community",
  guildOnly: true,
  private: true,
  options: [
    {
      name: "note",
      description: "What to tell people, like back at six.",
      type: "string",
      maxLength: import_constants.AFK.maxNote,
      unlogged: true
    }
  ],
  async run(interaction) {
    const guild = (0, import_command.inGuild)(interaction);
    const record = await (0, import_afk.goAway)(guild.id, interaction.user.id, interaction.options.getString("note"));
    await (0, import_discord.reply)(interaction, { embeds: [(0, import_afk.awayConfirm)(record)] });
  }
});
//# sourceMappingURL=afk.command.js.map