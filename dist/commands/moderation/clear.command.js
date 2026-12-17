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
var clear_command_exports = {};
__export(clear_command_exports, {
  default: () => clear_command_default
});
module.exports = __toCommonJS(clear_command_exports);
var import_discord = require("discord.js");
var import_constants = require("../../config/constants.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
var clear_command_default = (0, import_command.defineCommand)({
  name: "clear",
  description: "Bulk deletes recent messages in this channel.",
  category: "moderation",
  private: true,
  aliases: ["purge", "prune"],
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.ManageMessages],
  botPermissions: [import_discord.PermissionFlagsBits.ManageMessages],
  options: [
    {
      name: "amount",
      description: "How many messages to delete (1-100).",
      type: "integer",
      required: true,
      min: import_constants.LIMITS.bulkDeleteMin,
      max: import_constants.LIMITS.bulkDeleteMax
    },
    { name: "user", description: "Only delete messages from this user.", type: "user" }
  ],
  async run(interaction) {
    const channel = (0, import_command.inTextChannel)(interaction);
    const amount = interaction.options.getInteger("amount", true);
    const target = interaction.options.getUser("user");
    await interaction.deferReply();
    const fetched = await channel.messages.fetch({ limit: import_constants.LIMITS.bulkDeleteMax });
    const candidates = [...fetched.values()].filter((message) => message.id !== interaction.id).filter((message) => target ? message.author.id === target.id : true).filter((message) => !message.pinned).slice(0, amount);
    if (candidates.length === 0) throw new import_errors.UserFacingError("There was nothing to delete.");
    const deleted = await channel.bulkDelete(candidates, true);
    const skipped = candidates.length - deleted.size;
    await (0, import_discord2.reply)(interaction, {
      embeds: [
        (0, import_discord2.successEmbed)(
          `Deleted **${(0, import_format.formatNumber)(deleted.size)}** ${deleted.size === 1 ? "message" : "messages"}${target ? ` from ${target.toString()}` : ""}.` + (skipped > 0 ? `
-# ${(0, import_format.formatNumber)(skipped)} older than 14 days were left, since Discord will not bulk-delete those.` : "")
        )
      ]
    });
  }
});
//# sourceMappingURL=clear.command.js.map