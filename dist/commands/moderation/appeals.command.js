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
var appeals_command_exports = {};
__export(appeals_command_exports, {
  default: () => appeals_command_default
});
module.exports = __toCommonJS(appeals_command_exports);
var import_discord = require("discord.js");
var import_command = require("../../core/command.js");
var import_appeals = require("../../lib/appeals/index.js");
var import_discord2 = require("../../lib/discord/index.js");
var appeals_command_default = (0, import_command.defineCommand)({
  name: import_appeals.APPEAL_COMMAND,
  description: "Lets banned members appeal on the dashboard, and picks where staff see the appeals.",
  category: "moderation",
  guildOnly: true,
  private: true,
  permissions: [import_discord.PermissionFlagsBits.ManageGuild],
  async run(interaction, client) {
    const guild = (0, import_command.inGuild)(interaction);
    await (0, import_discord2.reply)(interaction, (0, import_appeals.appealSettingsPanel)(await (0, import_appeals.readAppealSettings)(client, guild), interaction.user.id));
  }
});
//# sourceMappingURL=appeals.command.js.map