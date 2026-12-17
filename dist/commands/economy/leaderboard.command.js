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
var leaderboard_command_exports = {};
__export(leaderboard_command_exports, {
  default: () => leaderboard_command_default
});
module.exports = __toCommonJS(leaderboard_command_exports);
var import_command = require("../../core/command.js");
var import_discord = require("../../lib/discord/index.js");
var import_economy = require("../../lib/economy/index.js");
async function show(interaction, client, kind) {
  const guild = (0, import_command.inGuild)(interaction);
  const rawSort = interaction.options.getString("sort")?.toLowerCase();
  const sort = rawSort === "wallet" || rawSort === "bank" ? rawSort : "total";
  const scope = interaction.options.getString("scope")?.toLowerCase() === "global" ? "global" : "server";
  await interaction.deferReply();
  await (0, import_discord.reply)(
    interaction,
    await (0, import_economy.boardMessage)(guild, { kind, sort, scope }, interaction.user.id, [...client.guilds.cache.keys()])
  );
}
var leaderboard_command_default = (0, import_command.defineCommand)({
  name: "leaderboard",
  description: "Shows the top ten, by money or by level.",
  category: "economy",
  aliases: ["lb", "top"],
  guildOnly: true,
  subcommands: [
    {
      name: "economy",
      description: "The ten richest people, in this server or across every server.",
      options: [
        {
          name: "scope",
          description: "Where to start: this server, or everybody's money across every server.",
          type: "string",
          choices: [
            { name: "This server", value: "server" },
            { name: "Every server", value: "global" }
          ]
        },
        {
          name: "sort",
          description: "What to start ranked by: wallet and bank together, or one of them.",
          type: "string",
          choices: [
            { name: "Total", value: "total" },
            { name: "Wallet", value: "wallet" },
            { name: "Bank", value: "bank" }
          ]
        }
      ],
      async run(interaction, client) {
        await show(interaction, client, "economy");
      }
    },
    {
      name: "levels",
      description: "The ten highest levels in this server.",
      async run(interaction, client) {
        await show(interaction, client, "levels");
      }
    }
  ],
  async run(interaction, client) {
    await show(interaction, client, client.featuresOff.has("economy") ? "levels" : "economy");
  }
});
//# sourceMappingURL=leaderboard.command.js.map