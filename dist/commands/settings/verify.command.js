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
var verify_command_exports = {};
__export(verify_command_exports, {
  default: () => verify_command_default
});
module.exports = __toCommonJS(verify_command_exports);
var import_discord = require("discord.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_verificationRepository = require("../../database/repositories/verificationRepository.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_settings = require("../../lib/settings/index.js");
async function openPanel(interaction) {
  const guild = (0, import_command.inGuild)(interaction);
  const config = (0, import_settings.normaliseVerify)(await (0, import_verificationRepository.getVerifyConfig)(guild.id));
  const role = config.roleId === null ? void 0 : guild.roles.cache.get(config.roleId);
  const me = guild.members.me;
  await (0, import_discord2.reply)(
    interaction,
    (0, import_settings.verifyPanel)(
      {
        config,
        roleTooHigh: role !== void 0 && me !== null && (role.managed || role.position >= me.roles.highest.position)
      },
      interaction.user.id
    )
  );
}
var verify_command_default = (0, import_settings.recordsSettings)(
  ["verification.update"],
  (0, import_command.defineCommand)({
    name: "verify",
    description: "Configures the verification system.",
    category: "settings",
    private: true,
    aliases: ["verification"],
    guildOnly: true,
    permissions: [import_discord.PermissionFlagsBits.ManageGuild],
    botPermissions: [import_discord.PermissionFlagsBits.ManageRoles, import_discord.PermissionFlagsBits.SendMessages],
    subcommands: [
      {
        name: "setup",
        description: "Open the verification panel.",
        async run(interaction) {
          await openPanel(interaction);
        }
      },
      {
        name: "edit",
        description: "Change the verification configuration.",
        async run(interaction) {
          await openPanel(interaction);
        }
      },
      {
        name: "disable",
        description: "Turn verification off.",
        async run(interaction) {
          const guild = (0, import_command.inGuild)(interaction);
          const removed = await (0, import_verificationRepository.deleteVerifyConfig)(guild.id);
          if (!removed) throw new import_errors.UserFacingError("Verification is not set up here.");
          await (0, import_discord2.reply)(interaction, { embeds: [(0, import_discord2.successEmbed)("Verification has been turned off.")] });
        }
      }
    ],
    async run(interaction) {
      await openPanel(interaction);
    }
  })
);
//# sourceMappingURL=verify.command.js.map