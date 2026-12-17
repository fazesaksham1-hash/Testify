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
var cooldowns_command_exports = {};
__export(cooldowns_command_exports, {
  default: () => cooldowns_command_default
});
module.exports = __toCommonJS(cooldowns_command_exports);
var import_constants = require("../../config/constants.js");
var import_command = require("../../core/command.js");
var import_economyRepository = require("../../database/repositories/economyRepository.js");
var import_discord = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
const TRACKED = [
  { key: "daily", label: "Daily reward", emoji: "\u{1F4C5}", field: "lastDaily", command: "/daily" },
  { key: "work", label: "Work", emoji: "\u{1F4BC}", field: "lastWorked", command: "/work" },
  { key: "rob", label: "Rob", emoji: "\u{1F978}", field: "lastRobbed", command: "/rob" },
  { key: "heist", label: "Heist", emoji: "\u{1F3AD}", field: "lastHeist", command: "/heist" },
  { key: "beg", label: "Beg", emoji: "\u{1F450}", field: "lastBegged", command: "/beg" }
];
var cooldowns_command_default = (0, import_command.defineCommand)({
  name: "cooldowns",
  description: "Shows your active economy cooldowns.",
  category: "economy",
  private: true,
  guildOnly: true,
  async run(interaction) {
    const guild = (0, import_command.inGuild)(interaction);
    const account = await (0, import_economyRepository.requireAccount)(guild.id, interaction.user.id);
    const now = Date.now();
    const fields = TRACKED.map((entry) => {
      const last = account[entry.field];
      const readyAt = last instanceof Date ? last.getTime() + import_constants.ECONOMY_COOLDOWNS[entry.key] : 0;
      const remaining = readyAt - now;
      return {
        name: `${entry.emoji} ${entry.label}`,
        value: remaining > 0 ? `\u23F3 ${(0, import_format.formatDuration)(remaining)}
\`${entry.command}\`` : `\u2705 Ready
\`${entry.command}\``,
        inline: true
      };
    });
    await (0, import_discord.reply)(interaction, {
      embeds: [
        (0, import_discord.embed)({
          category: "economy",
          title: "Your cooldowns",
          description: "When each economy command is next available.",
          fields
        })
      ]
    });
  }
});
//# sourceMappingURL=cooldowns.command.js.map