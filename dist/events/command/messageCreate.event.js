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
var messageCreate_event_exports = {};
__export(messageCreate_event_exports, {
  default: () => messageCreate_event_default
});
module.exports = __toCommonJS(messageCreate_event_exports);
var import_discord = require("discord.js");
var import_event = require("../../core/event.js");
var import_message = require("../../core/message.js");
let warnedAboutContent = false;
var messageCreate_event_default = (0, import_event.defineEvent)({
  name: import_discord.Events.MessageCreate,
  async run(client, message) {
    if (message.system || message.webhookId !== null) return;
    if (!warnedAboutContent && message.content === "" && message.attachments.size === 0 && !message.author.bot) {
      warnedAboutContent = true;
      client.logger.warn(
        "[INTENTS] Messages are arriving with no text. Turn on the Message Content intent: Discord Developer Portal \u2192 your app \u2192 Bot \u2192 Privileged Gateway Intents. Prefix commands cannot work until you do."
      );
    }
    await (0, import_message.runMessageHandlers)(message, client);
  }
});
//# sourceMappingURL=messageCreate.event.js.map