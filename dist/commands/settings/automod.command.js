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
var automod_command_exports = {};
__export(automod_command_exports, {
  default: () => automod_command_default
});
module.exports = __toCommonJS(automod_command_exports);
var import_discord = require("discord.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_Premium = require("../../database/models/Premium.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
var import_moderation = require("../../lib/moderation/index.js");
var import_shared = require("@testify/shared");
async function assertPremium(guildId) {
  const active = await (0, import_Premium.isPremiumActive)(guildId);
  if (!active) {
    throw new import_errors.UserFacingError(
      "\u{1F451} **Velox Premium Required!**\n**AutoMod Rules** are only available for Premium servers. Run `/premium` to upgrade!"
    );
  }
}
var automod_command_default = (0, import_command.defineCommand)({
  name: "automod",
  description: "Creates Discord AutoMod rules.",
  category: "settings",
  private: true,
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.ManageGuild],
  botPermissions: [import_discord.PermissionFlagsBits.ManageGuild],
  subcommands: [
    {
      name: "flagged-words",
      description: "Block profanity, sexual content and slurs.",
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        await assertPremium(guild.id);
        await interaction.deferReply();
        const rule = await (0, import_moderation.createAutomodRule)(
          guild,
          { preset: "flagged-words" },
          `Created by ${interaction.user.username}`
        );
        await (0, import_discord2.reply)(interaction, { embeds: [(0, import_discord2.successEmbed)(`AutoMod rule **${rule.name}** created.`)] });
      }
    },
    {
      name: "spam",
      description: "Block spam messages.",
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        await assertPremium(guild.id);
        await interaction.deferReply();
        const rule = await (0, import_moderation.createAutomodRule)(guild, { preset: "spam" }, `Created by ${interaction.user.username}`);
        await (0, import_discord2.reply)(interaction, { embeds: [(0, import_discord2.successEmbed)(`AutoMod rule **${rule.name}** created.`)] });
      }
    },
    {
      name: "mention-spam",
      description: "Block messages that mention too many people.",
      options: [
        {
          name: "limit",
          description: "How many mentions to allow in one message.",
          type: "integer",
          required: true,
          min: import_shared.AUTOMOD_LIMITS.minMentions,
          max: import_shared.AUTOMOD_LIMITS.maxMentions
        }
      ],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        await assertPremium(guild.id);
        await interaction.deferReply();
        const limit = interaction.options.getInteger("limit", true);
        const rule = await (0, import_moderation.createAutomodRule)(
          guild,
          { preset: "mention-spam", limit },
          `Created by ${interaction.user.username}`
        );
        await (0, import_discord2.reply)(interaction, { embeds: [(0, import_discord2.successEmbed)(`AutoMod rule **${rule.name}** created.`)] });
      }
    },
    {
      name: "keyword",
      description: "Block a word or phrase.",
      options: [{ name: "word", description: "The word or phrase to block.", type: "string", required: true }],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        await assertPremium(guild.id);
        await interaction.deferReply();
        const word = interaction.options.getString("word", true).trim();
        if (word === "") throw new import_errors.UserFacingError("Give a word or phrase to block.");
        const rule = await (0, import_moderation.createAutomodRule)(
          guild,
          { preset: "keyword", word },
          `Created by ${interaction.user.username}`
        );
        await (0, import_discord2.reply)(interaction, { embeds: [(0, import_discord2.successEmbed)(`AutoMod rule **${rule.name}** created.`)] });
      }
    },
    {
      name: "list",
      description: "List the AutoMod rules in this server.",
      async run(interaction, client) {
        const guild = (0, import_command.inGuild)(interaction);
        await assertPremium(guild.id);
        const rules = await (0, import_moderation.listAutomodRules)(guild, client.user?.id ?? "");
        await (0, import_discord2.reply)(interaction, {
          embeds: [
            (0, import_discord2.embed)({
              category: "settings",
              title: `AutoMod rules (${String(rules.length)})`,
              description: rules.map((rule) => `${rule.enabled ? "\u{1F7E2}" : "\u26AA"} **${rule.name}** \u2014 ${rule.trigger}`).join("\n") || "No rules configured."
            })
          ]
        });
      }
    },
    {
      name: "delete",
      description: "Deletes one of this server's AutoMod rules.",
      options: [
        {
          name: "rule-id",
          description: "Pick the rule to delete, or paste its ID.",
          type: "string",
          required: true,
          autocomplete: true
        }
      ],
      async run(interaction, client) {
        const guild = (0, import_command.inGuild)(interaction);
        await assertPremium(guild.id);
        const ruleId = interaction.options.getString("rule-id", true).trim();
        const rule = await guild.autoModerationRules.fetch(ruleId).catch(() => null);
        if (!rule) throw new import_errors.UserFacingError("No AutoMod rule with that id exists here.");
        const change = await (0, import_moderation.changeRule)(() => rule.delete(`Removed by ${interaction.user.username}`));
        if (change.outcome === "refused") {
          client.logger.warn(
            { guildId: guild.id, ruleId, creatorId: rule.creatorId, code: change.code, discordMessage: change.message },
            "[AUTOMOD] Discord refused to remove an AutoMod rule. Its code says why; the rule can still be removed in Discord."
          );
          throw new import_errors.UserFacingError(
            `Discord would not let me remove **${rule.name}**. Remove it under **Server Settings \u2192 AutoMod** instead.`
          );
        }
        if (change.outcome === "unavailable") throw new import_errors.UserFacingError("Discord did not answer. Try again shortly.");
        await (0, import_discord2.reply)(interaction, { embeds: [(0, import_discord2.successEmbed)(`Deleted AutoMod rule **${rule.name}**.`)] });
      }
    }
  ],
  async autocomplete(interaction, client) {
    const guild = interaction.guild;
    if (guild === null) {
      await interaction.respond([]);
      return;
    }
    const typed = interaction.options.getFocused().trim().toLowerCase();
    const rules = await (0, import_moderation.listAutomodRules)(guild, client.user?.id ?? "");
    await interaction.respond(
      rules.filter((rule) => rule.name.toLowerCase().includes(typed) || rule.id.startsWith(typed)).slice(0, 25).map((rule) => ({ name: (0, import_format.truncate)(`${rule.name} \xB7 ${rule.trigger}`, 100), value: rule.id }))
    );
  }
});
//# sourceMappingURL=automod.command.js.map