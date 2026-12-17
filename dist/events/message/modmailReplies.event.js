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
var modmailReplies_event_exports = {};
__export(modmailReplies_event_exports, {
  default: () => modmailReplies_event_default
});
module.exports = __toCommonJS(modmailReplies_event_exports);
var import_message = require("../../core/message.js");
var import_modmailRepository = require("../../database/repositories/modmailRepository.js");
var import_modmail = require("../../lib/modmail/index.js");
var modmailReplies_event_default = (0, import_message.defineMessageHandler)({
  name: "modmailReplies",
  order: 15,
  async run(message, client) {
    if (!message.inGuild() || !message.channel.isThread()) return;
    const settings = await (0, import_modmailRepository.getModmailSettings)(message.guild.id);
    if (settings === null) return;
    if (message.channel.parentId !== settings.channelId) return;
    const conversation = await (0, import_modmailRepository.conversationByThread)(message.channel.id);
    if (conversation === null) return;
    await (0, import_modmail.relayFromStaff)(client, conversation, message, settings);
  }
});
//# sourceMappingURL=modmailReplies.event.js.map