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
var guildList_command_exports = {};
__export(guildList_command_exports, {
  GUILD_PAGE_SIZE: () => GUILD_PAGE_SIZE,
  default: () => guildList_command_default,
  guildSummaries: () => guildSummaries,
  renderGuildPage: () => renderGuildPage
});
module.exports = __toCommonJS(guildList_command_exports);
var import_command = require("../../core/command.js");
var import_discord = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
const GUILD_PAGE_SIZE = 10;
function guildSummaries(client) {
  return [...client.guilds.cache.values()].map((guild) => ({
    id: guild.id,
    name: guild.name,
    memberCount: guild.memberCount,
    joinedAt: guild.joinedTimestamp
  })).sort((a, b) => b.memberCount - a.memberCount);
}
function renderGuildPage(items) {
  return (0, import_discord.embed)({
    category: "owner",
    title: "Servers",
    description: items.map(
      (guild) => `**${guild.name}** (\`${guild.id}\`)
> ${(0, import_format.formatNumber)(guild.memberCount)} members \xB7 joined ${(0, import_format.discordTime)(guild.joinedAt, "R")}`
    ).join("\n\n") || "The bot is not in any servers."
  });
}
var guildList_command_default = (0, import_command.defineCommand)({
  name: "guild-list",
  description: "Lists every server the bot is in.",
  category: "owner",
  private: true,
  ownerOnly: true,
  async run(interaction, client) {
    const page = (0, import_discord.buildPage)(
      {
        items: guildSummaries(client),
        pageSize: GUILD_PAGE_SIZE,
        id: "guilds",
        ownerId: interaction.user.id,
        render: renderGuildPage
      },
      0
    );
    await (0, import_discord.reply)(interaction, page);
  }
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  GUILD_PAGE_SIZE,
  guildSummaries,
  renderGuildPage
});
//# sourceMappingURL=guildList.command.js.map