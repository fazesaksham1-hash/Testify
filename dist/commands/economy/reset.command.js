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
var reset_command_exports = {};
__export(reset_command_exports, {
  default: () => reset_command_default
});
module.exports = __toCommonJS(reset_command_exports);
var import_discord = require("discord.js");
var import_button = require("../../core/button.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_economyRepository = require("../../database/repositories/economyRepository.js");
var import_discord2 = require("../../lib/discord/index.js");
var reset_command_default = (0, import_command.defineCommand)({
  name: "reset",
  description: "Resets economy or level data.",
  category: "economy",
  private: true,
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.Administrator],
  subcommands: [
    {
      name: "user",
      description: "Wipe one member's economy account.",
      options: [{ name: "user", description: "Whose account to wipe.", type: "user", required: true }],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const target = interaction.options.getUser("user", true);
        const deleted = await (0, import_economyRepository.deleteAccount)(guild.id, target.id);
        if (!deleted) throw new import_errors.UserFacingError(`${target.username} does not have an account here.`);
        await (0, import_discord2.reply)(interaction, { embeds: [(0, import_discord2.successEmbed)(`Wiped ${target}'s economy account.`)] });
      }
    },
    {
      name: "server",
      description: "Wipe every economy account in this server.",
      async run(interaction) {
        await (0, import_discord2.reply)(interaction, {
          embeds: [
            (0, import_discord2.warningEmbed)("This will delete **every** economy account in this server. There is no undo. Confirm below.")
          ],
          components: [
            (0, import_discord2.row)(
              (0, import_discord2.button)({
                id: (0, import_button.customId)("reset", "economy-yes", interaction.user.id),
                label: "Delete everything",
                style: import_discord.ButtonStyle.Danger
              }),
              (0, import_discord2.button)({
                id: (0, import_button.customId)("reset", "economy-no", interaction.user.id),
                label: "Cancel",
                style: import_discord.ButtonStyle.Secondary
              })
            )
          ]
        });
      }
    },
    {
      name: "levels",
      description: "Wipe every level in this server.",
      async run(interaction) {
        await (0, import_discord2.reply)(interaction, {
          embeds: [(0, import_discord2.warningEmbed)("This will reset **every** member's level in this server. Confirm below.")],
          components: [
            (0, import_discord2.row)(
              (0, import_discord2.button)({
                id: (0, import_button.customId)("reset", "levels-yes", interaction.user.id),
                label: "Reset all levels",
                style: import_discord.ButtonStyle.Danger
              }),
              (0, import_discord2.button)({
                id: (0, import_button.customId)("reset", "levels-no", interaction.user.id),
                label: "Cancel",
                style: import_discord.ButtonStyle.Secondary
              })
            )
          ]
        });
      }
    }
  ]
});
//# sourceMappingURL=reset.command.js.map