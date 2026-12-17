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
var banAudit_event_exports = {};
__export(banAudit_event_exports, {
  default: () => banAudit_event_default
});
module.exports = __toCommonJS(banAudit_event_exports);
var import_discord = require("discord.js");
var import_event = require("../../core/event.js");
var import_moderation = require("../../lib/moderation/index.js");
var banAudit_event_default = (0, import_event.defineEvent)({
  name: import_discord.Events.GuildBanAdd,
  async run(client, ban) {
    await (0, import_moderation.writeAuditLog)(client, ban.guild, {
      event: "banAdd",
      title: "Member banned",
      tone: "moderated",
      fields: [
        { name: "User", value: `${ban.user} (\`${ban.user.id}\`)`, inline: true },
        { name: "Reason", value: ban.reason ?? "No reason recorded" }
      ],
      thumbnail: ban.user.displayAvatarURL()
    });
  }
});
//# sourceMappingURL=banAudit.event.js.map