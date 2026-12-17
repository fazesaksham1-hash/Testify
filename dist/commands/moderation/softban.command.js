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
var softban_command_exports = {};
__export(softban_command_exports, {
  default: () => softban_command_default
});
module.exports = __toCommonJS(softban_command_exports);
var import_discord = require("discord.js");
var import_theme = require("../../config/theme.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_moderationRepository = require("../../database/repositories/moderationRepository.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
var import_moderation = require("../../lib/moderation/index.js");
const UNTIL = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC"
});
var softban_command_default = (0, import_command.defineCommand)({
  name: "softban",
  description: "Temporarily bans a user, lifting the ban automatically.",
  category: "moderation",
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.BanMembers],
  botPermissions: [import_discord.PermissionFlagsBits.BanMembers],
  subcommands: [
    {
      name: "add",
      description: "Softban a user for a set duration.",
      options: [
        { name: "user", description: "The user to softban.", type: "user", required: true },
        { name: "duration", description: "How long, for example 12h or 7d.", type: "string", required: true },
        { name: "reason", description: "Why they are being softbanned.", type: "string" }
      ],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const target = interaction.options.getUser("user", true);
        const reason = interaction.options.getString("reason") ?? import_moderation.DEFAULT_REASON;
        const durationMs = (0, import_format.parseDuration)(interaction.options.getString("duration", true));
        if (durationMs === null || durationMs <= 0) {
          throw new import_errors.UserFacingError("That duration is not valid. Try something like `12h` or `7d`.");
        }
        const member = await guild.members.fetch(target.id).catch(() => null);
        if (member) (0, import_moderation.assertModeratable)(interaction, member);
        const expiresAt = new Date(Date.now() + durationMs);
        const readable = (0, import_format.formatDurationLong)(durationMs);
        await (0, import_moderation.notifyTarget)(
          target,
          (0, import_moderation.dmEmbed)({
            action: `temporarily banned from ${guild.name}`,
            emoji: import_theme.theme.emoji.moderation,
            guild,
            moderator: interaction.user,
            reason,
            extra: [{ name: "Expires", value: (0, import_format.discordTime)(expiresAt, "R"), inline: true }]
          })
        );
        await guild.members.ban(target.id, {
          reason: (0, import_moderation.auditReason)(`${interaction.user.username} (softban ${readable}): ${reason}`)
        });
        await (0, import_moderationRepository.createSoftban)({
          guildId: guild.id,
          userId: target.id,
          moderatorId: interaction.user.id,
          reason,
          expiresAt
        });
        await (0, import_moderation.recordCase)(guild, {
          action: "softban",
          user: target,
          moderator: (0, import_moderation.moderatorOf)(interaction.user),
          reason,
          durationMs
        });
        await (0, import_discord2.reply)(interaction, {
          embeds: [
            (0, import_moderation.actionEmbed)({
              action: "User softbanned",
              emoji: import_theme.theme.emoji.moderation,
              guild,
              target,
              moderator: interaction.user,
              reason,
              extra: [
                { name: "Duration", value: readable, inline: true },
                { name: "Expires", value: (0, import_format.discordTime)(expiresAt, "R"), inline: true }
              ]
            })
          ]
        });
      }
    },
    {
      name: "remove",
      description: "Lift a softban immediately.",
      options: [
        {
          name: "user-id",
          description: "Pick the softbanned member, or paste their ID.",
          type: "string",
          required: true,
          autocomplete: true
        }
      ],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const userId = interaction.options.getString("user-id", true).replace(/\D/g, "");
        if (!await (0, import_moderation.revokeSoftban)(guild, userId, (0, import_moderation.moderatorOf)(interaction.user))) {
          throw new import_errors.UserFacingError("There is no active softban for that user.");
        }
        await (0, import_discord2.reply)(interaction, { embeds: [(0, import_discord2.successEmbed)("The softban has been lifted.")] });
      }
    },
    {
      name: "list",
      private: true,
      description: "List the active softbans in this server.",
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const active = await (0, import_moderationRepository.listActiveSoftbans)(guild.id);
        if (active.length === 0) {
          await (0, import_discord2.reply)(interaction, { embeds: [(0, import_discord2.successEmbed)("There are no active softbans.")] });
          return;
        }
        await (0, import_discord2.reply)(interaction, {
          embeds: [
            (0, import_discord2.embed)({
              category: "moderation",
              title: `Active softbans (${active.length})`,
              description: active.slice(0, 20).map((entry) => `<@${entry.userId}> \u2014 expires ${(0, import_format.discordTime)(entry.expiresAt, "R")}`).join("\n")
            })
          ]
        });
      }
    }
  ],
  async autocomplete(interaction, client) {
    const guildId = interaction.guildId;
    if (guildId === null) {
      await interaction.respond([]);
      return;
    }
    const typed = interaction.options.getFocused().trim().toLowerCase();
    const choices = (await (0, import_moderationRepository.listActiveSoftbans)(guildId)).map((entry) => ({
      name: `${client.users.cache.get(entry.userId)?.username ?? entry.userId} \xB7 until ${UNTIL.format(entry.expiresAt)} UTC`,
      value: entry.userId
    })).filter((choice) => choice.name.toLowerCase().includes(typed)).slice(0, 25);
    await interaction.respond(choices);
  }
});
//# sourceMappingURL=softban.command.js.map