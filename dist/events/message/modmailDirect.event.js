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
var modmailDirect_event_exports = {};
__export(modmailDirect_event_exports, {
  default: () => modmailDirect_event_default
});
module.exports = __toCommonJS(modmailDirect_event_exports);
var import_message = require("../../core/message.js");
var import_modmailRepository = require("../../database/repositories/modmailRepository.js");
var import_modmail = require("../../lib/modmail/index.js");
var modmailDirect_event_default = (0, import_message.defineMessageHandler)({
  name: "modmailDirect",
  order: 11,
  async run(message, client) {
    if (message.guild !== null) return;
    const conversation = await (0, import_modmailRepository.openConversationOf)(message.author.id);
    if (conversation === null) {
      await (0, import_modmail.offerModmail)(client, message);
      return;
    }
    await (0, import_modmail.relayFromMember)(client, conversation, message);
    return true;
  }
});
//# sourceMappingURL=modmailDirect.event.js.map