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
var statsEmbed_util_exports = {};
__export(statsEmbed_util_exports, {
  botStatsEmbed: () => botStatsEmbed,
  reachFields: () => reachFields
});
module.exports = __toCommonJS(statsEmbed_util_exports);
var import_node_os = require("node:os");
var import_discord = require("discord.js");
var import_brand = require("../../core/brand.js");
var import_embeds = require("../discord/embeds.util.js");
var import_format = require("../format/format.util.js");
function reachFields(client) {
  const members = client.guilds.cache.reduce((total, guild) => total + guild.memberCount, 0);
  return [
    { name: "Servers", value: (0, import_format.formatNumber)(client.guilds.cache.size), inline: true },
    { name: "Members", value: (0, import_format.formatNumber)(members), inline: true },
    { name: "Commands", value: (0, import_format.formatNumber)(client.commands.size), inline: true },
    { name: "Uptime", value: (0, import_format.formatUptime)(client.startedAt), inline: true },
    { name: "Latency", value: `${Math.max(0, Math.round(client.ws.ping))}ms`, inline: true }
  ];
}
function botStatsEmbed(client) {
  const usage = process.memoryUsage();
  return (0, import_embeds.embed)({
    category: "info",
    title: `${(0, import_brand.botName)()} statistics`,
    fields: [
      ...reachFields(client),
      { name: "Heap", value: (0, import_format.formatBytes)(usage.heapUsed), inline: true },
      { name: "CPU", value: (0, import_node_os.cpus)()[0]?.model.trim() ?? "Unknown" },
      { name: "Memory", value: `${(0, import_format.formatBytes)((0, import_node_os.totalmem)() - (0, import_node_os.freemem)())} / ${(0, import_format.formatBytes)((0, import_node_os.totalmem)())}`, inline: true },
      { name: "Node", value: process.version, inline: true },
      { name: "discord.js", value: `v${import_discord.version}`, inline: true }
    ],
    thumbnail: client.user?.displayAvatarURL(),
    footer: "Refreshes every five minutes"
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  botStatsEmbed,
  reachFields
});
//# sourceMappingURL=statsEmbed.util.js.map