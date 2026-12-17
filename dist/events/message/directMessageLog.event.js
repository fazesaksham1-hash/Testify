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
var directMessageLog_event_exports = {};
__export(directMessageLog_event_exports, {
  default: () => directMessageLog_event_default
});
module.exports = __toCommonJS(directMessageLog_event_exports);
var import_message = require("../../core/message.js");
var import_modmailRepository = require("../../database/repositories/modmailRepository.js");
var import_profileRepository = require("../../database/repositories/profileRepository.js");
var import_bot = require("../../lib/bot/index.js");
var directMessageLog_event_default = (0, import_message.defineMessageHandler)({
  name: "directMessageLog",
  order: 1,
  async run(message, client) {
    if (message.guild !== null) return;
    const channelId = client.env.CHANNEL_DM_LOG;
    if (channelId === void 0) return;
    if (await (0, import_modmailRepository.openConversationOf)(message.author.id) !== null) return;
    const channel = await client.channels.fetch(channelId).catch(() => null);
    if (!channel?.isTextBased() || !channel.isSendable()) return;
    const attachmentUrls = [...message.attachments.values()].map((file) => file.url);
    const posted = await channel.send(
      (0, import_bot.dmLogMessage)((0, import_bot.loggedUser)(message.author), {
        content: message.content,
        sentAt: message.createdAt,
        attachmentUrls
      })
    );
    await (0, import_profileRepository.logDirectMessage)({
      messageId: posted.id,
      authorId: message.author.id,
      content: message.content,
      attachmentUrls
    });
  }
});
//# sourceMappingURL=directMessageLog.event.js.map