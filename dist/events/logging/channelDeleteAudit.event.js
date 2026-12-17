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
var channelDeleteAudit_event_exports = {};
__export(channelDeleteAudit_event_exports, {
  default: () => channelDeleteAudit_event_default
});
module.exports = __toCommonJS(channelDeleteAudit_event_exports);
var import_discord = require("discord.js");
var import_event = require("../../core/event.js");
var import_moderation = require("../../lib/moderation/index.js");
var channelDeleteAudit_event_default = (0, import_event.defineEvent)({
  name: import_discord.Events.ChannelDelete,
  async run(client, channel) {
    if (!("guild" in channel)) return;
    await (0, import_moderation.writeAuditLog)(client, channel.guild, {
      event: "channelDelete",
      title: "Channel deleted",
      tone: "deleted",
      fields: [
        { name: "Channel", value: `\`${channel.name}\``, inline: true },
        { name: "Type", value: import_discord.ChannelType[channel.type], inline: true }
      ]
    });
  }
});
//# sourceMappingURL=channelDeleteAudit.event.js.map