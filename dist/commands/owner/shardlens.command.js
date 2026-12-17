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
var shardlens_command_exports = {};
__export(shardlens_command_exports, {
  default: () => shardlens_command_default,
  sendNote: () => sendNote,
  shardlensEmbed: () => shardlensEmbed
});
module.exports = __toCommonJS(shardlens_command_exports);
var import_command = require("../../core/command.js");
var import_bot = require("../../lib/bot/index.js");
var import_discord = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
const STATES = {
  off: "Off. Nothing is attached and nothing is sent. Set `SHARDLENS_MONGODB=true` to run a collector inside the bot on its MongoDB, or `SHARDLENS_URL` and `SHARDLENS_INGEST_KEY` to send to one you run.",
  waiting: "Waiting for the collector to answer. Events wait in memory and go once it does.",
  sending: "Sending every five seconds. Who ran each command is named only while the collector is in audit mode, and hashed otherwise."
};
function shardlensEmbed(status, note) {
  const lines = [STATES[status.state]];
  if (note !== void 0) lines.unshift(note, "");
  if (status.collector !== null) {
    lines.push("", `Its dashboard: ${status.collector}${status.inBot ? ", on the machine the bot runs on" : ""}`);
  }
  const problem = status.lastProblem;
  return (0, import_discord.embed)({
    category: "owner",
    title: "Shardlens analytics",
    description: lines.join("\n"),
    fields: status.state === "off" ? [] : [
      { name: "Mode", value: status.mode ?? "Known once the collector answers", inline: true },
      { name: "Waiting to send", value: (0, import_format.formatNumber)(status.queued), inline: true },
      { name: "Still being answered", value: (0, import_format.formatNumber)(status.waitingForResponse), inline: true },
      { name: "Dropped", value: (0, import_format.formatNumber)(status.dropped), inline: true },
      { name: "Failed sends", value: (0, import_format.formatNumber)(status.failedSends), inline: true },
      {
        name: "Last problem",
        value: problem === null ? "None since the bot started" : `\`${problem.name}\` ${(0, import_format.discordTime)(Date.parse(problem.at), "R")}`,
        inline: true
      }
    ]
  });
}
function sendNote(flushed) {
  if (flushed.problem !== null) {
    return `Could not send (\`${flushed.problem}\`). It keeps the events and tries again on its own.`;
  }
  if (flushed.sent === 0) return "Nothing was waiting to send.";
  return "Sent what was waiting.";
}
var shardlens_command_default = (0, import_command.defineCommand)({
  name: "shardlens",
  description: "Shows how the bot's Shardlens analytics are doing.",
  category: "owner",
  private: true,
  ownerOnly: true,
  subcommands: [
    {
      name: "status",
      description: "Shows whether analytics are on, where they go and what is waiting.",
      async run(interaction, client) {
        await (0, import_discord.reply)(interaction, { embeds: [shardlensEmbed((0, import_bot.shardlensStatus)(client))] });
      }
    },
    {
      name: "send",
      description: "Sends what is waiting now rather than at the next five-second send.",
      async run(interaction, client) {
        await interaction.deferReply();
        const flushed = await (0, import_bot.sendShardlensNow)(client);
        const status = flushed?.status ?? (0, import_bot.shardlensStatus)(client);
        await (0, import_discord.reply)(interaction, {
          embeds: [shardlensEmbed(status, flushed === null ? void 0 : sendNote(flushed))]
        });
      }
    }
  ]
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  sendNote,
  shardlensEmbed
});
//# sourceMappingURL=shardlens.command.js.map