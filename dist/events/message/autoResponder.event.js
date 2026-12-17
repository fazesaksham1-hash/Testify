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
var autoResponder_event_exports = {};
__export(autoResponder_event_exports, {
  default: () => autoResponder_event_default
});
module.exports = __toCommonJS(autoResponder_event_exports);
var import_errors = require("../../core/errors.js");
var import_message = require("../../core/message.js");
var import_autoResponderRepository = require("../../database/repositories/autoResponderRepository.js");
var import_autoResponders = require("../../lib/autoResponders/index.js");
var import_bot = require("../../lib/bot/index.js");
var autoResponder_event_default = (0, import_message.defineMessageHandler)({
  name: "autoResponder",
  order: 30,
  async run(message, client) {
    if (!message.inGuild() || message.system || message.content === "" || !message.channel.isSendable()) return;
    const responders = await (0, import_autoResponderRepository.listAutoResponders)(message.guildId);
    if (responders.length === 0) return;
    const responder = (0, import_autoResponders.responderFor)(message.content, responders);
    if (responder === null || !(0, import_autoResponders.shouldAnswer)(message.guildId, message.channelId, responder.id)) return;
    await message.reply({ content: responder.reply, allowedMentions: { parse: [], repliedUser: false } }).then(() => (0, import_bot.recordAction)(client, "auto_reply", message.guildId)).catch((error) => {
      client.logger.debug(
        { err: (0, import_errors.toError)(error), guildId: message.guildId, channelId: message.channelId },
        "[AUTO_RESPONDER] Could not reply. The bot may not be allowed to post or read history there."
      );
    });
  }
});
//# sourceMappingURL=autoResponder.event.js.map