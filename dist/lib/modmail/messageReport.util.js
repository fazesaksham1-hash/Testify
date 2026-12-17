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
var messageReport_util_exports = {};
__export(messageReport_util_exports, {
  clearReports: () => clearReports,
  reportDestination: () => reportDestination,
  reportForm: () => reportForm,
  reportLimitProblem: () => reportLimitProblem,
  reportPost: () => reportPost,
  sendReport: () => sendReport
});
module.exports = __toCommonJS(messageReport_util_exports);
var import_discord = require("discord.js");
var import_constants = require("../../config/constants.js");
var import_errors = require("../../core/errors.js");
var import_components = require("../discord/components.util.js");
var import_embeds = require("../discord/embeds.util.js");
var import_format = require("../format/format.util.js");
var import_modmail = require("./modmail.constants.js");
var import_modmailActions = require("./modmailActions.util.js");
const sent = /* @__PURE__ */ new Map();
const keyOf = (guildId, userId) => `${guildId}:${userId}`;
function recent(guildId, userId, now) {
  return (sent.get(keyOf(guildId, userId)) ?? []).filter((report) => now - report.at < import_constants.HOUR_MS);
}
function reportLimitProblem(guildId, userId, messageId, now = Date.now()) {
  const reports = recent(guildId, userId, now);
  if (reports.some((report) => report.messageId === messageId)) return "You have reported that message already.";
  if (reports.length >= import_modmail.REPORT_LIMITS.perHour) {
    return `You have sent ${String(import_modmail.REPORT_LIMITS.perHour)} reports in the last hour. Try again later, or message a moderator.`;
  }
  return null;
}
function noteReport(guildId, userId, messageId, now) {
  if (sent.size > import_modmail.REPORT_LIMITS.remembered) sent.clear();
  sent.set(keyOf(guildId, userId), [...recent(guildId, userId, now), { at: now, messageId }]);
}
function clearReports() {
  sent.clear();
}
function reportForm(message, ownerId) {
  return (0, import_components.modalForm)({
    id: import_modmail.REPORT_FORM_ID,
    action: "send",
    args: [message.channelId, message.id, ownerId],
    title: "Report a message",
    fields: [
      {
        id: "reason",
        label: "What is wrong with it",
        paragraph: true,
        maxLength: import_modmail.REPORT_LIMITS.reasonLength
      }
    ]
  });
}
async function reportDestination(guild, reporterId, message) {
  if (message.system) throw new import_errors.UserFacingError("Discord's own messages cannot be reported here.");
  if (message.author.id === reporterId) throw new import_errors.UserFacingError("You cannot report your own message.");
  const settings = await (0, import_modmailActions.readModmailSettings)(guild);
  if (!settings.enabled || settings.channelId === null || !settings.canUse) {
    throw new import_errors.UserFacingError("This server has not set up mod mail, so a report has nowhere to go. Tell a moderator.");
  }
  const problem = reportLimitProblem(guild.id, reporterId, message.id);
  if (problem !== null) throw new import_errors.UserFacingError(problem);
  return { channelId: settings.channelId, pingRoleId: settings.pingRoleId };
}
function reportPost(report) {
  const { reporter, message } = report;
  const link = `https://discord.com/channels/${message.guildId}/${message.channelId}/${message.id}`;
  const files = message.attachments.size;
  const quote = message.content === "" ? "*No text*" : (0, import_format.truncate)(message.content, import_modmail.REPORT_LIMITS.quoteLength);
  return {
    ...report.pingRoleId === null ? {} : { content: `<@&${report.pingRoleId}>` },
    embeds: [
      (0, import_embeds.embed)({
        category: "moderation",
        title: "\u{1F6A9} Message reported",
        description: quote,
        fields: [
          { name: "Written by", value: `<@${message.author.id}> (${message.author.username})`, inline: true },
          { name: "Reported by", value: `<@${reporter.id}> (${reporter.username})`, inline: true },
          { name: "Channel", value: `<#${message.channelId}>`, inline: true },
          { name: "Sent", value: (0, import_format.discordTime)(message.createdTimestamp, "f"), inline: true },
          ...files > 0 ? [{ name: "Attachments", value: String(files), inline: true }] : [],
          { name: "What is wrong with it", value: report.reason }
        ],
        footer: `Author ${message.author.id} \xB7 Message ${message.id}`
      })
    ],
    components: [(0, import_components.row)((0, import_components.linkButton)("Jump to message", link))],
    // The quote is somebody's own words, so only the role a manager chose is pinged.
    allowedMentions: { parse: [], roles: report.pingRoleId === null ? [] : [report.pingRoleId] }
  };
}
async function sendReport(reporter, channelId, messageId, reason) {
  const guild = reporter.guild;
  const channel = await guild.channels.fetch(channelId).catch(() => null);
  if (channel?.isTextBased() !== true || !channel.permissionsFor(reporter).has(import_discord.PermissionFlagsBits.ViewChannel)) {
    throw new import_errors.UserFacingError("That channel is gone, so there is nothing left to report.");
  }
  const message = await channel.messages.fetch(messageId).catch(() => null);
  if (message === null) throw new import_errors.UserFacingError("That message has been deleted, so there is nothing left to report.");
  if (reason === "") throw new import_errors.UserFacingError("Say what is wrong with it, so the moderators know what to look for.");
  const { channelId: destinationId, pingRoleId } = await reportDestination(guild, reporter.id, message);
  const destination = guild.channels.cache.get(destinationId);
  if (destination?.isSendable() !== true) {
    throw new import_errors.UserFacingError("This server's mod mail channel is gone. Tell a moderator.");
  }
  await destination.send(reportPost({ reporter: reporter.user, message, reason, pingRoleId }));
  noteReport(guild.id, reporter.id, message.id, Date.now());
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  clearReports,
  reportDestination,
  reportForm,
  reportLimitProblem,
  reportPost,
  sendReport
});
//# sourceMappingURL=messageReport.util.js.map