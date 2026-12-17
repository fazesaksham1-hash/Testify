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
var warn_command_exports = {};
__export(warn_command_exports, {
  default: () => warn_command_default
});
module.exports = __toCommonJS(warn_command_exports);
var import_discord = require("discord.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_moderationRepository = require("../../database/repositories/moderationRepository.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
var import_moderation = require("../../lib/moderation/index.js");
var import_shared = require("@testify/shared");
const USER_OPTION = { name: "user", description: "The member in question.", type: "user", required: true };
const WARN_ID_OPTION = {
  name: "warn-id",
  description: "Start typing to pick a warning.",
  type: "string",
  required: true,
  autocomplete: true
};
var warn_command_default = (0, import_command.defineCommand)({
  name: "warn",
  description: "Issues and manages warnings.",
  category: "moderation",
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.ModerateMembers],
  subcommands: [
    {
      name: "create",
      description: "Warn a member.",
      options: [
        USER_OPTION,
        {
          name: "reason",
          description: "Why they are being warned.",
          type: "string",
          required: true,
          maxLength: import_shared.WARNING_LIMITS.maxReason
        }
      ],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const target = interaction.options.getUser("user", true);
        const reason = interaction.options.getString("reason", true);
        if (target.bot) throw new import_errors.UserFacingError("Bots cannot be warned.");
        const member = await guild.members.fetch(target.id).catch(() => null);
        if (member) (0, import_moderation.assertModeratable)(interaction, member);
        const issued = await (0, import_moderation.issueWarning)({
          guild,
          user: target,
          member,
          moderator: { id: interaction.user.id, tag: interaction.user.username },
          reason
        });
        await (0, import_discord2.reply)(interaction, { embeds: [(0, import_moderation.warnedEmbed)(target, reason, issued)] });
      }
    },
    {
      name: "punishments",
      private: true,
      description: "Choose what each warning does: a timeout, a kick or a ban.",
      permissions: [import_discord.PermissionFlagsBits.ManageGuild],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        await (0, import_discord2.reply)(interaction, (0, import_moderation.warnLadderPanel)(await (0, import_moderation.readWarnLadder)(guild.id), interaction.user.id));
      }
    },
    {
      name: "list",
      description: "List a member's warnings.",
      options: [{ name: "user", description: "The member. Defaults to you.", type: "user" }],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const target = interaction.options.getUser("user") ?? interaction.user;
        const [record, { expireAfterDays }] = await Promise.all([
          (0, import_moderationRepository.getWarnings)(guild.id, target.id),
          (0, import_moderation.readWarnLadder)(guild.id)
        ]);
        if (!record || record.warnings.length === 0) {
          await (0, import_discord2.reply)(interaction, { embeds: [(0, import_discord2.successEmbed)(`${target} has no warnings.`)] });
          return;
        }
        const expired = (warning) => (0, import_shared.warningExpired)(warning.timestamp, expireAfterDays);
        const counting = record.warnings.filter((warning) => !expired(warning)).length;
        const total = String(record.warnings.length);
        await (0, import_discord2.reply)(interaction, {
          embeds: [
            (0, import_discord2.embed)({
              category: "moderation",
              title: `Warnings for ${target.username} (${counting === record.warnings.length ? total : `${total}, ${String(counting)} still counting`})`,
              description: record.warnings.slice(-15).map(
                (warning) => `\`${warning.warnId}\` \u2014 ${(0, import_format.truncate)(warning.reason, 80)}
> by ${(0, import_format.mentionOf)(warning.executorId)} ${(0, import_format.discordTime)(warning.timestamp, "R")} \xB7 ${(0, import_moderation.warningActionText)(warning)}` + (expired(warning) ? " \xB7 no longer counts" : "")
              ).join("\n\n"),
              thumbnail: target.displayAvatarURL()
            })
          ]
        });
      }
    },
    {
      name: "info",
      description: "Show one warning in full, including its edit history.",
      options: [USER_OPTION, WARN_ID_OPTION],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const target = interaction.options.getUser("user", true);
        const warnId = interaction.options.getString("warn-id", true);
        const [record, { expireAfterDays }] = await Promise.all([
          (0, import_moderationRepository.getWarnings)(guild.id, target.id),
          (0, import_moderation.readWarnLadder)(guild.id)
        ]);
        const warning = record?.warnings.find((candidate) => candidate.warnId === warnId);
        if (!warning) throw new import_errors.UserFacingError(`No warning with ID \`${warnId}\` for ${target}.`);
        await (0, import_discord2.reply)(interaction, {
          embeds: [
            (0, import_discord2.embed)({
              category: "moderation",
              title: `Warning ${warning.warnId}`,
              fields: [
                { name: "User", value: `${target}`, inline: true },
                { name: "Moderator", value: (0, import_format.mentionOf)(warning.executorId), inline: true },
                { name: "Issued", value: (0, import_format.discordTime)(warning.timestamp, "F"), inline: true },
                { name: "Action", value: (0, import_moderation.warningActionText)(warning), inline: true },
                ...(0, import_shared.warningExpired)(warning.timestamp, expireAfterDays) ? [{ name: "Counts", value: `No, it is older than ${String(expireAfterDays)} days`, inline: true }] : [],
                { name: "Reason", value: warning.reason },
                {
                  name: `Edits (${warning.edits.length})`,
                  value: warning.edits.map(
                    (edit) => `${(0, import_format.discordTime)(edit.editedAt, "R")} by <@${edit.editedById}>
> "${(0, import_format.truncate)(edit.oldReason, 60)}" \u2192 "${(0, import_format.truncate)(edit.newReason, 60)}"`
                  ).join("\n") || "None"
                }
              ]
            })
          ]
        });
      }
    },
    {
      name: "edit",
      description: "Change the reason on a warning.",
      options: [
        USER_OPTION,
        WARN_ID_OPTION,
        {
          name: "reason",
          description: "The new reason.",
          type: "string",
          required: true,
          maxLength: import_shared.WARNING_LIMITS.maxReason
        }
      ],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const target = interaction.options.getUser("user", true);
        const warnId = interaction.options.getString("warn-id", true);
        const reason = interaction.options.getString("reason", true);
        const updated = await (0, import_moderationRepository.editWarning)(guild.id, target.id, warnId, reason, {
          id: interaction.user.id,
          tag: interaction.user.username
        });
        if (!updated) throw new import_errors.UserFacingError(`No warning with ID \`${warnId}\` for ${target}.`);
        await (0, import_discord2.reply)(interaction, { embeds: [(0, import_discord2.successEmbed)(`Warning \`${warnId}\` has been updated.`)] });
      }
    },
    {
      name: "remove",
      description: "Delete a single warning.",
      options: [USER_OPTION, WARN_ID_OPTION],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const target = interaction.options.getUser("user", true);
        const warnId = interaction.options.getString("warn-id", true);
        const removed = await (0, import_moderationRepository.removeWarning)(guild.id, target.id, warnId);
        if (!removed) throw new import_errors.UserFacingError(`No warning with ID \`${warnId}\` for ${target}.`);
        await (0, import_discord2.reply)(interaction, { embeds: [(0, import_discord2.successEmbed)(`Warning \`${warnId}\` has been removed.`)] });
      }
    },
    {
      name: "clear",
      description: "Delete every warning for a member.",
      options: [USER_OPTION],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const target = interaction.options.getUser("user", true);
        const cleared = await (0, import_moderationRepository.clearWarnings)(guild.id, target.id);
        if (!cleared) throw new import_errors.UserFacingError(`${target} has no warnings.`);
        await (0, import_discord2.reply)(interaction, { embeds: [(0, import_discord2.successEmbed)(`Cleared every warning for ${target}.`)] });
      }
    }
  ],
  async autocomplete(interaction) {
    const guildId = interaction.guildId;
    const targetId = interaction.options.get("user")?.value;
    if (guildId === null || typeof targetId !== "string") {
      await interaction.respond([]);
      return;
    }
    const query = interaction.options.getFocused().toLowerCase();
    const record = await (0, import_moderationRepository.getWarnings)(guildId, targetId);
    const choices = (record?.warnings ?? []).slice().reverse().filter((warning) => warning.warnId.toLowerCase().includes(query) || warning.reason.toLowerCase().includes(query)).slice(0, 25).map((warning) => ({
      name: (0, import_format.truncate)(`${warning.warnId} \u2014 ${warning.reason}`, 100),
      value: warning.warnId
    }));
    await interaction.respond(choices);
  }
});
//# sourceMappingURL=warn.command.js.map