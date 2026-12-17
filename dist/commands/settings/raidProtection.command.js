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
var raidProtection_command_exports = {};
__export(raidProtection_command_exports, {
  default: () => raidProtection_command_default
});
module.exports = __toCommonJS(raidProtection_command_exports);
var import_discord = require("discord.js");
var import_command = require("../../core/command.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_raid = require("../../lib/raid/index.js");
var raidProtection_command_default = (0, import_command.defineCommand)({
  name: import_raid.RAID_COMMAND,
  description: "Holds back brand new accounts and alerts staff when joins spike.",
  category: "settings",
  private: true,
  aliases: ["raid", "anti-raid"],
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.ManageGuild, import_discord.PermissionFlagsBits.ModerateMembers],
  async run(interaction) {
    await (0, import_discord2.reply)(interaction, (0, import_raid.raidPanel)(await (0, import_raid.readRaidOverview)((0, import_command.inGuild)(interaction)), interaction.user.id));
  }
});
//# sourceMappingURL=raidProtection.command.js.map