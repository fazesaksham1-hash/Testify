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
var bot_command_exports = {};
__export(bot_command_exports, {
  default: () => bot_command_default
});
module.exports = __toCommonJS(bot_command_exports);
var import_node_os = require("node:os");
var import_discord = require("discord.js");
var import_instance = require("../../config/instance.js");
var import_brand = require("../../core/brand.js");
var import_command = require("../../core/command.js");
var import_bot = require("../../lib/bot/index.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
var import_info = require("../../lib/info/index.js");
async function showUptime(interaction, client) {
  await (0, import_discord2.reply)(interaction, {
    embeds: [
      (0, import_discord2.embed)({
        category: "info",
        title: "Uptime",
        description: [
          `**Process** ${(0, import_format.formatUptime)(client.startedAt)}`,
          `**Gateway** ${client.uptime === null ? "not connected" : (0, import_format.formatUptime)(Date.now() - client.uptime)}`,
          `**Started** ${(0, import_format.discordTime)(client.startedAt, "R")}`
        ].join("\n")
      })
    ]
  });
}
async function showSpecs(interaction, client) {
  const usage = process.memoryUsage();
  const cpu = (0, import_node_os.cpus)()[0];
  await (0, import_discord2.reply)(interaction, {
    embeds: [
      (0, import_discord2.embed)({
        category: "info",
        title: "Hardware and runtime",
        fields: [
          { name: "Platform", value: `${(0, import_node_os.type)()} (${(0, import_node_os.platform)()} ${(0, import_node_os.arch)()})`, inline: true },
          { name: "CPU", value: cpu?.model.trim() ?? "Unknown", inline: true },
          { name: "Cores", value: String((0, import_node_os.cpus)().length), inline: true },
          { name: "Heap used", value: (0, import_format.formatBytes)(usage.heapUsed), inline: true },
          { name: "RSS", value: (0, import_format.formatBytes)(usage.rss), inline: true },
          {
            name: "System memory",
            value: `${(0, import_format.formatBytes)((0, import_node_os.totalmem)() - (0, import_node_os.freemem)())} / ${(0, import_format.formatBytes)((0, import_node_os.totalmem)())}`,
            inline: true
          },
          { name: "Node", value: process.version, inline: true },
          { name: "discord.js", value: `v${import_discord.version}`, inline: true },
          { name: "Latency", value: `${Math.max(0, Math.round(client.ws.ping))}ms`, inline: true }
        ]
      })
    ]
  });
}
async function showInfo(interaction, client) {
  await (0, import_discord2.reply)(interaction, {
    embeds: [
      (0, import_discord2.embed)({
        category: "info",
        title: `About ${(0, import_brand.botName)()}`,
        description: "An open source, multipurpose Discord bot written in TypeScript.",
        fields: [...(0, import_info.reachFields)(client), { name: "Developer", value: (0, import_instance.instanceConfig)().developer, inline: true }],
        thumbnail: client.user?.displayAvatarURL()
      })
    ],
    components: [(0, import_discord2.row)(...(0, import_bot.projectLinkButtons)())]
  });
}
var bot_command_default = (0, import_command.defineCommand)({
  name: "bot",
  description: "Information about the bot itself.",
  category: "info",
  private: true,
  subcommands: [
    { name: "info", description: "General information about the bot.", run: showInfo },
    { name: "uptime", description: "How long the bot has been running.", run: showUptime },
    { name: "specs", description: "Hardware and runtime details.", run: showSpecs }
  ]
});
//# sourceMappingURL=bot.command.js.map