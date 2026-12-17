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
var roleAudit_event_exports = {};
__export(roleAudit_event_exports, {
  default: () => roleAudit_event_default
});
module.exports = __toCommonJS(roleAudit_event_exports);
var import_discord = require("discord.js");
var import_event = require("../../core/event.js");
var import_moderation = require("../../lib/moderation/index.js");
var roleAudit_event_default = (0, import_event.defineEvent)({
  name: import_discord.Events.GuildRoleCreate,
  async run(client, role) {
    await (0, import_moderation.writeAuditLog)(client, role.guild, {
      event: "roleCreate",
      title: "Role created",
      tone: "created",
      fields: [
        { name: "Role", value: `${role} (\`${role.name}\`)`, inline: true },
        { name: "Colour", value: role.hexColor, inline: true }
      ]
    });
  }
});
//# sourceMappingURL=roleAudit.event.js.map