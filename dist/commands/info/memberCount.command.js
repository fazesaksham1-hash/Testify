"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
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
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var memberCount_command_exports = {};
__export(memberCount_command_exports, {
  default: () => memberCount_command_default
});
module.exports = __toCommonJS(memberCount_command_exports);
var import_quickchart_js = __toESM(require("quickchart-js"));
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_discord = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
var import_info = require("../../lib/info/index.js");
var memberCount_command_default = (0, import_command.defineCommand)({
  name: "member-count",
  description: "Charts the member breakdown for this server.",
  category: "info",
  private: true,
  guildOnly: true,
  cooldown: 1e4,
  options: [
    {
      name: "chart-type",
      description: "How to display the chart.",
      type: "string",
      choices: [
        { name: "bar", value: "bar" },
        { name: "pie", value: "pie" },
        { name: "doughnut", value: "doughnut" }
      ]
    }
  ],
  async run(interaction) {
    const guild = (0, import_command.inGuild)(interaction);
    await interaction.deferReply();
    const chartType = interaction.options.getString("chart-type") ?? "bar";
    const { total, people, bots, joinedDay, joinedWeek } = await (0, import_info.readMemberCounts)(guild);
    const chart = new import_quickchart_js.default().setConfig({
      type: chartType,
      data: {
        labels: ["Total", "People", "Bots", "Joined 24h", "Joined 7d"],
        datasets: [
          {
            label: "Members",
            data: [total, people, bots, joinedDay, joinedWeek],
            backgroundColor: ["#36a2eb", "#ffce56", "#ff6384", "#cc65fe", "#66ff99"]
          }
        ]
      },
      options: { plugins: { title: { display: true, text: guild.name } } }
    }).setWidth(600).setHeight(340).setBackgroundColor("#151515");
    let url;
    try {
      url = await chart.getShortUrl();
    } catch (error) {
      throw new import_errors.ServiceError("quickchart", error);
    }
    await (0, import_discord.reply)(interaction, {
      embeds: [
        (0, import_discord.embed)({
          category: "info",
          title: `Member count for ${guild.name}`,
          description: [
            `**Total** ${(0, import_format.formatNumber)(total)}`,
            `**People** ${(0, import_format.formatNumber)(people)}`,
            `**Bots** ${(0, import_format.formatNumber)(bots)}`,
            `**Joined in the last 24h** ${(0, import_format.formatNumber)(joinedDay)}`,
            `**Joined in the last 7 days** ${(0, import_format.formatNumber)(joinedWeek)}`
          ].join("\n"),
          image: url
        })
      ]
    });
  }
});
//# sourceMappingURL=memberCount.command.js.map