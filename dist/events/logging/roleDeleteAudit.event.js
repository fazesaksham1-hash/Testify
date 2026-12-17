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
var roleDeleteAudit_event_exports = {};
__export(roleDeleteAudit_event_exports, {
  default: () => roleDeleteAudit_event_default
});
module.exports = __toCommonJS(roleDeleteAudit_event_exports);
var import_discord = require("discord.js");
var import_event = require("../../core/event.js");
var import_moderation = require("../../lib/moderation/index.js");
var roleDeleteAudit_event_default = (0, import_event.defineEvent)({
  name: import_discord.Events.GuildRoleDelete,
  async run(client, role) {
    await (0, import_moderation.writeAuditLog)(client, role.guild, {
      event: "roleDelete",
      title: "Role deleted",
      tone: "deleted",
      fields: [
        { name: "Role", value: `\`${role.name}\``, inline: true },
        { name: "Members", value: String(role.members.size), inline: true }
      ]
    });
  }
});
//# sourceMappingURL=roleDeleteAudit.event.js.map