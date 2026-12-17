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
var guildMemberRemove_event_exports = {};
__export(guildMemberRemove_event_exports, {
  default: () => guildMemberRemove_event_default
});
module.exports = __toCommonJS(guildMemberRemove_event_exports);
var import_discord = require("discord.js");
var import_errors = require("../../core/errors.js");
var import_event = require("../../core/event.js");
var import_dashboardAccessRepository = require("../../database/repositories/dashboardAccessRepository.js");
var import_birthdays = require("../../lib/birthdays/index.js");
var import_info = require("../../lib/info/index.js");
var import_invites = require("../../lib/invites/index.js");
var import_moderation = require("../../lib/moderation/index.js");
var import_settings = require("../../lib/settings/index.js");
var import_welcome = require("../../lib/welcome/index.js");
var guildMemberRemove_event_default = (0, import_event.defineEvent)({
  name: import_discord.Events.GuildMemberRemove,
  async run(client, member) {
    (0, import_info.countMove)(client, member, "leave");
    const steps = {
      auditLog: () => (0, import_moderation.writeAuditLog)(client, member.guild, {
        event: "memberLeave",
        title: "Member left",
        tone: "left",
        fields: [
          { name: "Member", value: `${member.user.username} (\`${member.id}\`)`, inline: true },
          { name: "Member count", value: String(member.guild.memberCount), inline: true }
        ],
        thumbnail: member.user.displayAvatarURL()
      }),
      goodbye: () => (0, import_welcome.sendGoodbye)(client, member),
      birthday: () => (0, import_birthdays.forgetLeaver)(member.guild.id, member.id),
      dashboardAccess: () => (0, import_dashboardAccessRepository.removeAccess)(member.guild.id, member.id),
      ...client.featuresOff.has("invites") ? {} : { invites: () => (0, import_invites.trackLeave)(member) },
      counters: () => (0, import_settings.syncVoiceCounters)(client, member.guild)
    };
    const names = Object.keys(steps);
    const outcomes = await Promise.allSettled(Object.values(steps).map(async (step) => step()));
    outcomes.forEach((outcome, index) => {
      if (outcome.status === "fulfilled") return;
      client.logger.error(
        { err: (0, import_errors.toError)(outcome.reason), step: names[index], guildId: member.guild.id },
        "[MEMBER_LEAVE] One step of handling a member leaving failed; the others still ran."
      );
    });
  }
});
//# sourceMappingURL=guildMemberRemove.event.js.map