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
var serverInfo_command_exports = {};
__export(serverInfo_command_exports, {
  default: () => serverInfo_command_default
});
module.exports = __toCommonJS(serverInfo_command_exports);
var import_discord = require("discord.js");
var import_command = require("../../core/command.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
const TEXT_TYPES = [import_discord.ChannelType.GuildText, import_discord.ChannelType.GuildAnnouncement, import_discord.ChannelType.GuildForum];
const VOICE_TYPES = [import_discord.ChannelType.GuildVoice, import_discord.ChannelType.GuildStageVoice];
const THREAD_TYPES = [import_discord.ChannelType.PublicThread, import_discord.ChannelType.PrivateThread, import_discord.ChannelType.AnnouncementThread];
var serverInfo_command_default = (0, import_command.defineCommand)({
  name: "server-info",
  description: "Displays information about this server.",
  category: "info",
  private: true,
  aliases: ["server", "guildinfo"],
  guildOnly: true,
  async run(interaction) {
    const guild = (0, import_command.inGuild)(interaction);
    await interaction.deferReply();
    await guild.members.fetch().catch(() => null);
    const bots = guild.members.cache.filter((member) => member.user.bot).size;
    const humans = guild.memberCount - bots;
    const count = (types) => guild.channels.cache.filter((channel) => types.includes(channel.type)).size;
    const roles = guild.roles.cache.filter((role) => role.name !== "@everyone").sort((a, b) => b.position - a.position);
    const builder = (0, import_discord2.embed)({
      category: "info",
      title: guild.name,
      description: guild.description ?? "No description set.",
      fields: [
        {
          name: "General",
          value: [
            `\u{1F4DC} **Created** ${(0, import_format.discordTime)(guild.createdAt, "R")}`,
            `\u{1F4B3} **ID** ${guild.id}`,
            `\u{1F451} **Owner** <@${guild.ownerId}>`,
            `\u{1F30D} **Language** ${localeName(guild.preferredLocale)}`,
            `\u{1F4BB} **Vanity URL** ${guild.vanityURLCode ?? "None"}`
          ].join("\n")
        },
        {
          name: "Security",
          value: [
            `\u{1F440} **Explicit filter** ${(0, import_format.titleCase)(import_discord.GuildExplicitContentFilter[guild.explicitContentFilter])}`,
            `\u{1F51E} **NSFW level** ${(0, import_format.titleCase)(import_discord.GuildNSFWLevel[guild.nsfwLevel])}`,
            `\u{1F512} **Verification** ${(0, import_format.titleCase)(import_discord.GuildVerificationLevel[guild.verificationLevel])}`
          ].join("\n"),
          inline: true
        },
        {
          name: `Members (${(0, import_format.formatNumber)(guild.memberCount)})`,
          value: [`\u{1F465} **People** ${(0, import_format.formatNumber)(humans)}`, `\u{1F916} **Bots** ${(0, import_format.formatNumber)(bots)}`].join("\n"),
          inline: true
        },
        {
          name: "Boosts",
          value: [`\u{1F4C8} **Tier** ${guild.premiumTier}`, `\u{1F48E} **Boosts** ${guild.premiumSubscriptionCount ?? 0}`].join(
            "\n"
          ),
          inline: true
        },
        {
          name: `Channels (${guild.channels.cache.size})`,
          value: [
            `\u{1F4AC} **Text** ${count(TEXT_TYPES)}`,
            `\u{1F50A} **Voice** ${count(VOICE_TYPES)}`,
            `\u{1F9F5} **Threads** ${count(THREAD_TYPES)}`,
            `\u{1F4D1} **Categories** ${count([import_discord.ChannelType.GuildCategory])}`
          ].join("\n"),
          inline: true
        },
        {
          name: `Emojis & stickers (${guild.emojis.cache.size + guild.stickers.cache.size})`,
          value: [
            `\u{1F4FA} **Animated** ${guild.emojis.cache.filter((emoji) => emoji.animated).size}`,
            `\u{1F5FF} **Static** ${guild.emojis.cache.filter((emoji) => !emoji.animated).size}`,
            `\u{1F3F7} **Stickers** ${guild.stickers.cache.size}`
          ].join("\n"),
          inline: true
        },
        {
          name: "Features",
          value: (0, import_format.truncate)(guild.features.map((feature) => `- ${(0, import_format.titleCase)(feature)}`).join("\n") || "None", 1e3),
          inline: true
        },
        {
          name: `Roles (${roles.size})`,
          value: (0, import_format.truncate)(roles.map((role) => role.toString()).join(" ") || "None", 1e3)
        }
      ],
      footer: `${guild.name} \u2022 ${guild.id}`,
      ...guild.iconURL() !== null ? { thumbnail: guild.iconURL({ size: 1024 }) } : {},
      ...guild.bannerURL() !== null ? { image: guild.bannerURL({ size: 1024 }) } : {}
    });
    await (0, import_discord2.reply)(interaction, { embeds: [builder] });
  }
});
function localeName(locale) {
  try {
    return new Intl.DisplayNames(["en"], { type: "language" }).of(locale) ?? locale;
  } catch {
    return locale;
  }
}
//# sourceMappingURL=serverInfo.command.js.map