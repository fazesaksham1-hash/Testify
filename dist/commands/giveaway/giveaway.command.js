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
var giveaway_command_exports = {};
__export(giveaway_command_exports, {
  default: () => giveaway_command_default
});
module.exports = __toCommonJS(giveaway_command_exports);
var import_discord = require("discord.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_language = require("../../core/language.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
var import_giveaways = require("../../lib/giveaways/index.js");
const MESSAGE_ID = {
  name: "message-id",
  description: "Pick the giveaway, or paste the ID of its message.",
  type: "string",
  required: true,
  autocomplete: true
};
async function giveawayHere(interaction, client) {
  const messageId = interaction.options.getString("message-id", true).trim();
  const found = await (0, import_giveaways.findGiveaway)(client, (0, import_command.inGuild)(interaction).id, messageId);
  if (found === null) throw new import_errors.UserFacingError("There is no giveaway with that message ID in this server.");
  return found;
}
const prizeOf = (giveaway) => `**${(0, import_format.escapeMarkdown)(giveaway.prize)}**`;
var giveaway_command_default = (0, import_command.defineCommand)({
  name: "giveaway",
  description: "Runs giveaways.",
  category: "giveaway",
  private: true,
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.ManageGuild],
  botPermissions: [import_discord.PermissionFlagsBits.SendMessages, import_discord.PermissionFlagsBits.EmbedLinks],
  subcommands: [
    {
      name: "start",
      description: "Start a giveaway.",
      options: [
        { name: "prize", description: "What is being given away.", type: "string", required: true, maxLength: 256 },
        { name: "duration", description: "How long it runs, for example 1h or 3d.", type: "string", required: true },
        {
          name: "winners",
          description: "How many winners to draw. 1 unless you say.",
          type: "integer",
          min: 1,
          max: 20
        },
        {
          name: "channel",
          description: "Where to post it. Defaults to this channel.",
          type: "channel"
        }
      ],
      async run(interaction, client) {
        const guild = (0, import_command.inGuild)(interaction);
        const durationMs = (0, import_format.parseDuration)(interaction.options.getString("duration", true));
        if (durationMs === null || durationMs <= 0) {
          throw new import_errors.UserFacingError("That duration is not valid. Try `1h`, `12h` or `3d`.");
        }
        const channel = (0, import_command.textChannelOption)(interaction, "channel") ?? interaction.channel;
        if (!channel?.isTextBased() || !("guild" in channel)) {
          throw new import_errors.UserFacingError("Pick a text channel in this server.");
        }
        (0, import_discord2.requirePostable)(channel, (0, import_language.readerLanguage)(interaction), [import_discord.PermissionFlagsBits.EmbedLinks]);
        const prize = interaction.options.getString("prize", true);
        await (0, import_giveaways.startGiveaway)(client, guild, {
          channelId: channel.id,
          prize,
          winnerCount: interaction.options.getInteger("winners") ?? 1,
          durationMs,
          hostedBy: interaction.user
        });
        await (0, import_discord2.reply)(interaction, {
          embeds: [
            (0, import_discord2.successEmbed)(
              `The giveaway for **${(0, import_format.escapeMarkdown)(prize)}** is up in ${channel.toString()}. It ends ${(0, import_format.discordTime)(Date.now() + durationMs, "R")}, after **${(0, import_format.formatDurationLong)(durationMs)}**.`
            )
          ]
        });
      }
    },
    {
      name: "end",
      description: "End a running giveaway early.",
      options: [MESSAGE_ID],
      async run(interaction, client) {
        const giveaway = await giveawayHere(interaction, client);
        await (0, import_giveaways.endGiveaway)(client, (0, import_command.inGuild)(interaction).id, giveaway.messageId);
        await (0, import_discord2.reply)(interaction, { embeds: [(0, import_discord2.successEmbed)(`Ended the giveaway for ${prizeOf(giveaway)}.`)] });
      }
    },
    {
      name: "reroll",
      description: "Pick new winners for a finished giveaway.",
      options: [MESSAGE_ID],
      async run(interaction, client) {
        const giveaway = await giveawayHere(interaction, client);
        await (0, import_giveaways.rerollGiveaway)(client, (0, import_command.inGuild)(interaction).id, giveaway.messageId);
        await (0, import_discord2.reply)(interaction, { embeds: [(0, import_discord2.successEmbed)(`Drew new winners for ${prizeOf(giveaway)}.`)] });
      }
    },
    {
      name: "delete",
      description: "Deletes a giveaway and its message, without drawing anybody.",
      options: [MESSAGE_ID],
      async run(interaction, client) {
        const giveaway = await giveawayHere(interaction, client);
        await (0, import_giveaways.deleteGiveaway)(client, (0, import_command.inGuild)(interaction).id, giveaway.messageId);
        await (0, import_discord2.reply)(interaction, { embeds: [(0, import_discord2.successEmbed)(`Deleted the giveaway for ${prizeOf(giveaway)}.`)] });
      }
    }
  ],
  async autocomplete(interaction, client) {
    const guildId = interaction.guildId;
    if (guildId === null) {
      await interaction.respond([]);
      return;
    }
    const subcommand = interaction.options.getSubcommand(false);
    const typed = interaction.options.getFocused().trim().toLowerCase();
    const offered = (await (0, import_giveaways.listGiveaways)(client, guildId)).filter((row) => subcommand === "end" ? !row.ended : subcommand === "reroll" ? row.ended : true).filter((row) => row.prize.toLowerCase().includes(typed) || row.messageId.startsWith(typed)).slice(0, 25);
    await interaction.respond(
      offered.map((row) => ({
        name: (0, import_format.truncate)(`${row.prize} \xB7 ${row.ended ? "ended" : "running"}`, 100),
        value: row.messageId
      }))
    );
  }
});
//# sourceMappingURL=giveaway.command.js.map