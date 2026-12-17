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
var botNotifications_command_exports = {};
__export(botNotifications_command_exports, {
  default: () => botNotifications_command_default
});
module.exports = __toCommonJS(botNotifications_command_exports);
var import_command = require("../../core/command.js");
var import_discord = require("../../lib/discord/index.js");
var import_notices = require("../../lib/notices/index.js");
var botNotifications_command_default = (0, import_command.defineCommand)({
  name: "bot-notifications",
  description: "Shows what the bot's owners want everybody to know, such as a feature being down.",
  category: "info",
  aliases: ["notifications", "notices"],
  private: true,
  async run(interaction, client) {
    const { notices } = await (0, import_notices.readNoticeFeed)(interaction.user.id, { markRead: true });
    const ownerId = client.isOwner(interaction.user.id) ? interaction.user.id : null;
    await (0, import_discord.reply)(interaction, (0, import_notices.noticeBoard)(ownerId === null ? notices : await (0, import_notices.allNotices)(), ownerId));
  }
});
//# sourceMappingURL=botNotifications.command.js.map