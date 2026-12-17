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
var channelCreateAudit_event_exports = {};
__export(channelCreateAudit_event_exports, {
  default: () => channelCreateAudit_event_default
});
module.exports = __toCommonJS(channelCreateAudit_event_exports);
var import_discord = require("discord.js");
var import_event = require("../../core/event.js");
var import_moderation = require("../../lib/moderation/index.js");
var channelCreateAudit_event_default = (0, import_event.defineEvent)({
  name: import_discord.Events.ChannelCreate,
  async run(client, channel) {
    await (0, import_moderation.writeAuditLog)(client, channel.guild, {
      event: "channelCreate",
      title: "Channel created",
      tone: "created",
      fields: [
        { name: "Channel", value: `${channel} (\`${channel.name}\`)`, inline: true },
        { name: "Type", value: import_discord.ChannelType[channel.type], inline: true }
      ]
    });
  }
});
//# sourceMappingURL=channelCreateAudit.event.js.map