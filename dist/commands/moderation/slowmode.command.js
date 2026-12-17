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
var slowmode_command_exports = {};
__export(slowmode_command_exports, {
  default: () => slowmode_command_default
});
module.exports = __toCommonJS(slowmode_command_exports);
var import_discord = require("discord.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
var import_moderation = require("../../lib/moderation/index.js");
var import_shared = require("@testify/shared");
var slowmode_command_default = (0, import_command.defineCommand)({
  name: "slowmode",
  description: "Sets the slowmode for a channel.",
  category: "moderation",
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.ManageChannels],
  botPermissions: [import_discord.PermissionFlagsBits.ManageChannels],
  options: [
    { name: "duration", description: "For example 10s, 5m or 0 to turn it off.", type: "string", required: true },
    {
      name: "channel",
      description: "The channel to change. Defaults to this one.",
      type: "channel"
    }
  ],
  async run(interaction) {
    const channel = (0, import_command.channelOption)(interaction, "channel") ?? (0, import_command.inTextChannel)(interaction);
    const raw = interaction.options.getString("duration", true);
    const durationMs = raw === "0" ? 0 : (0, import_format.parseDuration)(raw);
    if (durationMs === null) throw new import_errors.UserFacingError("That duration is not valid. Try `10s`, `5m` or `0`.");
    const seconds = Math.floor(durationMs / 1e3);
    if (seconds > import_shared.CHANNEL_TOOL_LIMITS.maxSlowmodeSeconds)
      throw new import_errors.UserFacingError("Slowmode cannot be longer than six hours.");
    await (0, import_moderation.setSlowmode)(channel, seconds, `Set by ${interaction.user.username}`);
    await (0, import_discord2.reply)(interaction, {
      embeds: [
        (0, import_discord2.successEmbed)(
          seconds === 0 ? `Slowmode has been turned off in ${channel}.` : `Slowmode in ${channel} is now **${(0, import_format.formatDurationLong)(seconds * 1e3)}**.`
        )
      ]
    });
  }
});
//# sourceMappingURL=slowmode.command.js.map