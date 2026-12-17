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
var messageUpdateAudit_event_exports = {};
__export(messageUpdateAudit_event_exports, {
  default: () => messageUpdateAudit_event_default
});
module.exports = __toCommonJS(messageUpdateAudit_event_exports);
var import_discord = require("discord.js");
var import_event = require("../../core/event.js");
var import_format = require("../../lib/format/index.js");
var import_moderation = require("../../lib/moderation/index.js");
function shown(content) {
  if (content === null) return "*Not cached.*";
  return content === "" ? "*No text.*" : (0, import_format.truncate)(content, 900);
}
var messageUpdateAudit_event_default = (0, import_event.defineEvent)({
  name: import_discord.Events.MessageUpdate,
  async run(client, before, after) {
    if (!after.guild || after.author?.bot === true) return;
    if (before.content === after.content) return;
    await (0, import_moderation.writeAuditLog)(client, after.guild, {
      event: "messageUpdate",
      title: "Message edited",
      tone: "updated",
      fields: [
        { name: "Author", value: after.author ? `${after.author}` : "Unknown", inline: true },
        { name: "Channel", value: `<#${after.channelId}>`, inline: true },
        { name: "Before", value: shown(before.content) },
        { name: "After", value: shown(after.content) }
      ]
    });
  }
});
//# sourceMappingURL=messageUpdateAudit.event.js.map