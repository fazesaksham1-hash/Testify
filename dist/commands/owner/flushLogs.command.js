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
var flushLogs_command_exports = {};
__export(flushLogs_command_exports, {
  default: () => flushLogs_command_default
});
module.exports = __toCommonJS(flushLogs_command_exports);
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_discord = require("../../lib/discord/index.js");
const MAX_FLUSH = 100;
var flushLogs_command_default = (0, import_command.defineCommand)({
  name: "flush-logs",
  description: "Deletes the bot's own recent messages in this channel.",
  category: "owner",
  private: true,
  guildOnly: true,
  ownerOnly: true,
  options: [{ name: "amount", description: "How many to scan (1-100).", type: "integer", min: 1, max: MAX_FLUSH }],
  async run(interaction, client) {
    const channel = (0, import_command.inTextChannel)(interaction);
    const limit = interaction.options.getInteger("amount") ?? MAX_FLUSH;
    await interaction.deferReply();
    const fetched = await channel.messages.fetch({ limit: MAX_FLUSH });
    const mine = [...fetched.values()].filter((message) => message.author.id === client.user?.id).slice(0, limit);
    if (mine.length === 0) throw new import_errors.UserFacingError("I have no recent messages to remove here.");
    const deleted = await channel.bulkDelete(mine, true);
    await (0, import_discord.reply)(interaction, {
      embeds: [(0, import_discord.successEmbed)(`Removed **${deleted.size}** of my messages.`)]
    });
  }
});
//# sourceMappingURL=flushLogs.command.js.map