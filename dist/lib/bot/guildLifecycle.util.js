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
var guildLifecycle_util_exports = {};
__export(guildLifecycle_util_exports, {
  announceGuildChange: () => announceGuildChange,
  buildGuildEmbed: () => buildGuildEmbed
});
module.exports = __toCommonJS(guildLifecycle_util_exports);
var import_discord = require("discord.js");
var import_theme = require("../../config/theme.js");
var import_brand = require("../../core/brand.js");
var import_errors = require("../../core/errors.js");
var import_embeds = require("../discord/embeds.util.js");
var import_format = require("../format/format.util.js");
async function buildGuildEmbed(client, guild, kind) {
  const owner = await guild.fetchOwner().catch(() => null);
  const inviteUrl = kind === "joined" ? await createInvite(guild) : null;
  const total = client.guilds.cache.size;
  const bot = (0, import_brand.botName)();
  const fields = [
    {
      name: "Server",
      value: `**${(0, import_format.escapeMarkdown)(guild.name)}**
\`${guild.id}\`
-# Made ${(0, import_format.discordTime)(Number(import_discord.SnowflakeUtil.timestampFrom(guild.id)), "R")}`,
      inline: true
    },
    {
      name: "Owner",
      value: owner ? `<@${owner.id}>
**@${(0, import_format.escapeMarkdown)(owner.user.username)}**
\`${owner.id}\`` : `Unknown
\`${guild.ownerId}\``,
      inline: true
    },
    { name: "Members", value: (0, import_format.formatNumber)(guild.memberCount), inline: true },
    { name: "Channels", value: (0, import_format.formatNumber)(guild.channels.cache.size), inline: true },
    { name: "Roles", value: (0, import_format.formatNumber)(guild.roles.cache.size), inline: true },
    {
      name: "Boosts",
      value: `Level ${String(guild.premiumTier)} \xB7 ${(0, import_format.formatNumber)(guild.premiumSubscriptionCount ?? 0)}`,
      inline: true
    },
    { name: "Language", value: guild.preferredLocale, inline: true },
    { name: "Server count", value: (0, import_format.formatNumber)(total), inline: true }
  ];
  if (inviteUrl !== null) fields.push({ name: "Invite", value: inviteUrl, inline: false });
  const icon = guild.iconURL();
  const banner = guild.bannerURL({ size: 1024 });
  return (0, import_embeds.embed)({
    colour: kind === "joined" ? import_theme.theme.colours.success : import_theme.theme.colours.error,
    title: kind === "joined" ? "\u{1F4E5} Joined a new server" : "\u{1F4E4} Left a server",
    description: kind === "joined" ? `**${(0, import_format.escapeMarkdown)(guild.name)}** added ${bot} to their server.` : `${bot} is no longer in **${(0, import_format.escapeMarkdown)(guild.name)}**.`,
    fields,
    ...icon !== null ? { thumbnail: icon } : {},
    ...banner !== null ? { image: banner } : {},
    footer: `Now in ${(0, import_format.formatNumber)(total)} ${total === 1 ? "server" : "servers"}`
  });
}
async function createInvite(guild) {
  const me = guild.members.me;
  const channel = me === null ? void 0 : guild.channels.cache.find(
    (candidate) => candidate.isTextBased() && candidate.permissionsFor(me).has(import_discord.PermissionFlagsBits.CreateInstantInvite)
  );
  if (channel === void 0) return null;
  try {
    const invite = await guild.invites.create(channel.id, { maxAge: 0, maxUses: 0 });
    return invite.url;
  } catch {
    return null;
  }
}
async function announceGuildChange(client, guild, kind) {
  const channelId = client.env.CHANNEL_GUILD_LOG;
  client.logger.info(
    { guildId: guild.id, guildName: guild.name, members: guild.memberCount, total: client.guilds.cache.size },
    kind === "joined" ? "[GUILD] Added to a server." : "[GUILD] Removed from a server."
  );
  if (channelId === void 0) return;
  try {
    const channel = await client.channels.fetch(channelId);
    if (!channel?.isTextBased() || !channel.isSendable()) return;
    await channel.send({ embeds: [await buildGuildEmbed(client, guild, kind)], allowedMentions: { parse: [] } });
  } catch (error) {
    client.logger.warn({ err: (0, import_errors.toError)(error) }, "[GUILD] Could not post the server change to the guild log channel.");
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  announceGuildChange,
  buildGuildEmbed
});
//# sourceMappingURL=guildLifecycle.util.js.map