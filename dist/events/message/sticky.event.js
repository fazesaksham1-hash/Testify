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
var sticky_event_exports = {};
__export(sticky_event_exports, {
  default: () => sticky_event_default
});
module.exports = __toCommonJS(sticky_event_exports);
var import_message = require("../../core/message.js");
var import_stickyRepository = require("../../database/repositories/stickyRepository.js");
var import_discord = require("../../lib/discord/index.js");
var sticky_event_default = (0, import_message.defineMessageHandler)({
  name: "stickyMessage",
  order: 60,
  async run(message, _client) {
    if (!message.guild || !message.channel.isSendable()) return;
    const due = await (0, import_stickyRepository.bumpSticky)(message.guild.id, message.channelId);
    if (!due) return;
    if (due.lastMessageId !== null) {
      await message.channel.messages.delete(due.lastMessageId).catch(() => null);
    }
    const posted = await message.channel.send({
      embeds: [(0, import_discord.embed)({ category: "settings", title: "Sticky message", description: due.message })]
    });
    await (0, import_stickyRepository.setStickyMessageId)(message.guild.id, message.channelId, posted.id);
  }
});
//# sourceMappingURL=sticky.event.js.map