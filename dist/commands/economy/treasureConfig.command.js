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
var treasureConfig_command_exports = {};
__export(treasureConfig_command_exports, {
  default: () => treasureConfig_command_default
});
module.exports = __toCommonJS(treasureConfig_command_exports);
var import_discord = require("discord.js");
var import_treasure = require("../../buttons/treasure.js");
var import_constants = require("../../config/constants.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_treasureRepository = require("../../database/repositories/treasureRepository.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
var import_settings = require("../../lib/settings/index.js");
var treasureConfig_command_default = (0, import_settings.recordsSettings)(
  ["treasure.update"],
  (0, import_command.defineCommand)({
    name: "treasure",
    description: "Configures random money drops in chat.",
    category: "economy",
    private: true,
    guildOnly: true,
    permissions: [import_discord.PermissionFlagsBits.ManageGuild],
    subcommands: [
      {
        name: "configure",
        description: "Set how treasure drops behave.",
        options: [
          { name: "enabled", description: "Whether drops happen at all.", type: "boolean", required: true },
          {
            name: "min-messages",
            description: "Fewest messages between drops.",
            type: "integer",
            min: 5,
            max: 500
          },
          {
            name: "max-messages",
            description: "Most messages between drops.",
            type: "integer",
            min: 5,
            max: 1e3
          },
          { name: "min-amount", description: "Smallest drop.", type: "integer", min: 1, max: 1e5 },
          { name: "max-amount", description: "Largest drop.", type: "integer", min: 1, max: 1e5 }
        ],
        async run(interaction) {
          const guild = (0, import_command.inGuild)(interaction);
          const existing = await (0, import_treasureRepository.getTreasureConfig)(guild.id);
          const minMessages = interaction.options.getInteger("min-messages") ?? existing?.minMessages ?? import_constants.TREASURE_DEFAULTS.minMessages;
          const maxMessages = interaction.options.getInteger("max-messages") ?? existing?.maxMessages ?? import_constants.TREASURE_DEFAULTS.maxMessages;
          const minAmount = interaction.options.getInteger("min-amount") ?? existing?.minAmount ?? import_constants.TREASURE_DEFAULTS.minAmount;
          const maxAmount = interaction.options.getInteger("max-amount") ?? existing?.maxAmount ?? import_constants.TREASURE_DEFAULTS.maxAmount;
          if (minMessages > maxMessages)
            throw new import_errors.UserFacingError("The minimum message count cannot exceed the maximum.");
          if (minAmount > maxAmount) throw new import_errors.UserFacingError("The minimum amount cannot exceed the maximum.");
          await (0, import_treasureRepository.saveTreasureConfig)(guild.id, {
            isEnabled: interaction.options.getBoolean("enabled", true),
            minMessages,
            maxMessages,
            minAmount,
            maxAmount,
            cooldownMs: existing?.cooldownMs ?? import_constants.TREASURE_DEFAULTS.cooldownMs,
            lastModifiedBy: interaction.user.id
          });
          await (0, import_discord2.reply)(interaction, { embeds: [(0, import_discord2.successEmbed)("Treasure drop settings saved.")] });
        }
      },
      {
        name: "status",
        description: "Show the current treasure settings.",
        async run(interaction) {
          const guild = (0, import_command.inGuild)(interaction);
          const config = await (0, import_treasureRepository.getTreasureConfig)(guild.id);
          await (0, import_discord2.reply)(interaction, {
            embeds: [
              (0, import_discord2.embed)({
                category: "economy",
                title: "Treasure drops",
                description: config ? config.isEnabled ? "Enabled." : "Configured but currently disabled." : "Not configured. Use `/treasure configure`.",
                ...config ? {
                  fields: [
                    {
                      name: "Messages between drops",
                      value: `${config.minMessages}\u2013${config.maxMessages}`,
                      inline: true
                    },
                    {
                      name: "Drop size",
                      value: `${(0, import_format.formatNumber)(config.minAmount)}\u2013${(0, import_format.formatNumber)(config.maxAmount)}`,
                      inline: true
                    },
                    { name: "Cooldown", value: (0, import_format.formatDuration)(config.cooldownMs), inline: true }
                  ]
                } : {}
              })
            ]
          });
        }
      }
    ],
    async run(interaction) {
      const guild = (0, import_command.inGuild)(interaction);
      const config = await (0, import_treasureRepository.getTreasureConfig)(guild.id);
      await (0, import_discord2.reply)(interaction, (0, import_treasure.treasurePanel)((0, import_treasure.settingsOf)(config), config !== null));
    }
  })
);
//# sourceMappingURL=treasureConfig.command.js.map