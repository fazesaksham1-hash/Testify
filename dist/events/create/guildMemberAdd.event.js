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
var guildMemberAdd_event_exports = {};
__export(guildMemberAdd_event_exports, {
  default: () => guildMemberAdd_event_default
});
module.exports = __toCommonJS(guildMemberAdd_event_exports);
var import_discord = require("discord.js");
var import_errors = require("../../core/errors.js");
var import_event = require("../../core/event.js");
var import_autoRoleRepository = require("../../database/repositories/autoRoleRepository.js");
var import_welcomeRepository = require("../../database/repositories/welcomeRepository.js");
var import_info = require("../../lib/info/index.js");
var import_invites = require("../../lib/invites/index.js");
var import_moderation = require("../../lib/moderation/index.js");
var import_raid = require("../../lib/raid/index.js");
var import_roles = require("../../lib/roles/index.js");
var import_settings = require("../../lib/settings/index.js");
var import_welcome = require("../../lib/welcome/index.js");
var guildMemberAdd_event_default = (0, import_event.defineEvent)({
  name: import_discord.Events.GuildMemberAdd,
  async run(client, member) {
    (0, import_info.countMove)(client, member, "join");
    if (!client.featuresOff.has("invites")) await (0, import_invites.trackJoin)(client, member);
    await (0, import_raid.guardJoin)(client, member);
    await (0, import_moderation.writeAuditLog)(client, member.guild, {
      event: "memberJoin",
      title: "Member joined",
      tone: "created",
      fields: [
        { name: "Member", value: `${member} (\`${member.id}\`)`, inline: true },
        { name: "Member count", value: String(member.guild.memberCount), inline: true }
      ],
      thumbnail: member.user.displayAvatarURL()
    });
    const autoRoles = await (0, import_autoRoleRepository.getAutoRoles)(member.guild.id);
    if (autoRoles && autoRoles.roleIds.length > 0) {
      await Promise.all(
        autoRoles.roleIds.map(async (roleId) => {
          const role = member.guild.roles.cache.get(roleId);
          if (role !== void 0 && (0, import_roles.isPowerful)(role)) {
            client.logger.warn(
              { roleId, guildId: member.guild.id },
              "[AUTO_ROLE] Did not give a role on join, because it now carries moderation or admin permissions. Choose another with /auto-role."
            );
            return;
          }
          await member.roles.add(roleId, "Auto-role").catch((error) => {
            client.logger.warn(
              { err: (0, import_errors.toError)(error), roleId, guildId: member.guild.id },
              "[AUTO_ROLE] Could not give a role on join. Check the role sits below the bot's highest role."
            );
          });
        })
      );
    }
    const settings = await (0, import_welcomeRepository.getWelcome)(member.guild.id);
    const welcome = (0, import_welcome.normaliseWelcome)(settings);
    if (welcome !== null) {
      const channel = await client.channels.fetch(welcome.channelId).catch(() => null);
      if (channel?.isTextBased() === true && channel.isSendable()) {
        const greeting = await (0, import_welcome.greetingFor)(member, welcome, settings).catch((error) => {
          client.logger.warn(
            { err: (0, import_errors.toError)(error), guildId: member.guild.id },
            "[WELCOME] Could not build the greeting"
          );
          return null;
        });
        if (greeting !== null) await channel.send(greeting);
      }
    }
    await (0, import_settings.syncVoiceCounters)(client, member.guild);
  }
});
//# sourceMappingURL=guildMemberAdd.event.js.map