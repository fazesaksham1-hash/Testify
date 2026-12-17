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
var levellingSystem_command_exports = {};
__export(levellingSystem_command_exports, {
  default: () => levellingSystem_command_default
});
module.exports = __toCommonJS(levellingSystem_command_exports);
var import_discord = require("discord.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_Premium = require("../../database/models/Premium.js");
var import_levelRepository = require("../../database/repositories/levelRepository.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_levelling = require("../../lib/levelling/index.js");
var import_settings = require("../../lib/settings/index.js");
async function assertPremium(guildId) {
  const active = await (0, import_Premium.isPremiumActive)(guildId);
  if (!active) {
    throw new import_errors.UserFacingError(
      "\u{1F451} **Velox Premium Required!**\nThe **Levelling System** is only available for Premium servers. Run `/premium` to upgrade!"
    );
  }
}
async function openPanel(interaction, tab) {
  const guild = (0, import_command.inGuild)(interaction);
  await assertPremium(guild.id);
  const config = (0, import_levelling.normaliseSettings)(await (0, import_levelRepository.getLevelSettings)(guild.id));
  await (0, import_discord2.reply)(interaction, (0, import_levelling.levelPanel)({ tab, config }, interaction.user.id));
}
var levellingSystem_command_default = (0, import_settings.recordsSettings)(
  ["levelling.update"],
  (0, import_command.defineCommand)({
    name: "levelling",
    description: "Configures the levelling system.",
    category: "levelling",
    private: true,
    aliases: ["levels"],
    guildOnly: true,
    permissions: [import_discord.PermissionFlagsBits.ManageGuild],
    subcommands: [
      {
        name: "setup",
        description: "Open the levelling panel and switch it on.",
        async run(interaction) {
          await openPanel(interaction, "overview");
        }
      },
      {
        name: "edit",
        description: "Change the levelling configuration.",
        async run(interaction) {
          await openPanel(interaction, "overview");
        }
      },
      {
        name: "boosts",
        description: "Choose which roles earn bonus XP.",
        async run(interaction) {
          await openPanel(interaction, "boosts");
        }
      },
      {
        name: "rewards",
        description: "Choose which roles are handed out at which level.",
        async run(interaction) {
          await openPanel(interaction, "rewards");
        }
      },
      {
        name: "ignored",
        description: "Choose channels and roles that earn no XP.",
        async run(interaction) {
          await openPanel(interaction, "ignores");
        }
      },
      {
        name: "reset",
        description: "Remove the levelling configuration. Earned XP is kept.",
        async run(interaction) {
          const guild = (0, import_command.inGuild)(interaction);
          await assertPremium(guild.id);
          const removed = await (0, import_levelRepository.deleteLevelSettings)(guild.id);
          if (!removed) throw new import_errors.UserFacingError("Levelling is not configured here.");
          await (0, import_discord2.reply)(interaction, {
            embeds: [(0, import_discord2.successEmbed)("Levelling configuration removed. Everyone keeps the XP they earned.")]
          });
        }
      }
    ],
    async run(interaction) {
      await openPanel(interaction, "overview");
    }
  })
);
//# sourceMappingURL=levellingSystem.command.js.map