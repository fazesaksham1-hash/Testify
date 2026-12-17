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
var appealPanel_util_exports = {};
__export(appealPanel_util_exports, {
  appealDecisionText: () => appealDecisionText,
  appealPost: () => appealPost,
  appealSettingsPanel: () => appealSettingsPanel
});
module.exports = __toCommonJS(appealPanel_util_exports);
var import_discord = require("discord.js");
var import_theme = require("../../config/theme.js");
var import_button = require("../../core/button.js");
var import_appeals = require("./appeals.constants.js");
var import_components = require("../discord/components.util.js");
var import_containers = require("../discord/containers.util.js");
var import_format = require("../format/format.util.js");
var import_settingsScreen = require("../settings/settingsScreen.util.js");
var import_shared = require("@testify/shared");
function statusLine(appeal) {
  if (appeal.status === "open") return "\u{1F7E1} **Waiting** for somebody with Ban Members to decide.";
  const word = appeal.status === "accepted" ? "\u2705 **Accepted** \u2014 the ban was lifted" : "\u274C **Refused**";
  const by = appeal.decidedByName === null ? "" : ` by ${appeal.decidedByName}`;
  const when = appeal.decidedAt === null ? "" : ` ${(0, import_format.discordTime)(appeal.decidedAt, "R")}`;
  const line = `${word}${by}${when}`;
  return appeal.reason === "" ? line : `${line}
${(0, import_format.blockquote)(appeal.reason)}`;
}
function appealPost(appeal) {
  const parts = [
    (0, import_containers.text)(`## \u2696\uFE0F Ban appeal
${(0, import_format.blockquote)(appeal.text)}`),
    (0, import_containers.text)(`-# From <@${appeal.userId}> (${appeal.username}) \xB7 ${appeal.userId} \xB7 ${(0, import_format.discordTime)(appeal.createdAt, "R")}`),
    (0, import_containers.divider)(),
    (0, import_containers.text)(statusLine(appeal))
  ];
  if (appeal.status === "open") {
    parts.push(
      (0, import_components.row)(
        (0, import_components.button)({
          id: (0, import_button.customId)(import_appeals.APPEAL_ID, "accept", appeal.id),
          label: "Accept and unban",
          style: import_discord.ButtonStyle.Success
        }),
        (0, import_components.button)({ id: (0, import_button.customId)(import_appeals.APPEAL_ID, "refuse", appeal.id), label: "Refuse", style: import_discord.ButtonStyle.Danger })
      )
    );
  }
  const accent = appeal.status === "accepted" ? import_theme.theme.colours.success : import_theme.theme.colours.error;
  return (0, import_containers.containerMessage)((0, import_containers.container)(appeal.status === "open" ? { category: "moderation", parts } : { accent, parts }));
}
function appealDecisionText(appeal, guildName) {
  const lines = [
    appeal.status === "accepted" ? `\u2696\uFE0F Your appeal to **${guildName}** was accepted, and your ban has been lifted.` : `\u2696\uFE0F Your appeal to **${guildName}** was refused.`
  ];
  if (appeal.reason !== "") lines.push((0, import_format.blockquote)(appeal.reason));
  return lines.join("\n");
}
function cooldownLabel(days) {
  return `${String(days)} days after a refusal`;
}
function appealSettingsPanel(settings, ownerId, note) {
  const status = !settings.dashboard ? `${(0, import_settingsScreen.statusDot)(false)} \u2014 appeals are written on the web dashboard, which this bot does not run.` : settings.enabled ? `${(0, import_settingsScreen.statusDot)(true)} \u2014 appeals are shown to staff in <#${settings.channelId ?? ""}>.` : settings.channelId === null ? `${(0, import_settingsScreen.statusDot)(false)} \u2014 pick a channel below, then turn it on.` : `${(0, import_settingsScreen.statusDot)(false)} \u2014 banned members cannot appeal yet.`;
  return (0, import_settingsScreen.settingsScreen)({
    id: import_appeals.APPEAL_SETTINGS_ID,
    ownerId,
    category: "moderation",
    title: "\u2696\uFE0F Ban appeals",
    status,
    ...note !== void 0 ? { note } : {},
    rows: [
      { label: "Waiting for a decision", value: String(settings.open) },
      ...settings.channelId !== null && !settings.canSend ? [{ label: "\u26A0\uFE0F I cannot post there", value: "Let me send messages in that channel, or pick another." }] : []
    ],
    pickers: [
      {
        label: "Shown to staff in",
        hint: "Each appeal is posted here, with buttons to accept or refuse it. Keep it to staff.",
        control: (0, import_components.row)(
          (0, import_components.channelSelect)({
            id: (0, import_button.customId)(import_appeals.APPEAL_SETTINGS_ID, "channel", ownerId),
            placeholder: "Channel for appeals\u2026",
            ...settings.channelId === null ? {} : { defaultChannelIds: [settings.channelId] }
          })
        )
      },
      {
        label: "After a refusal",
        hint: "How long somebody waits before they can appeal again.",
        control: (0, import_components.row)(
          (0, import_components.select)({
            id: (0, import_button.customId)(import_appeals.APPEAL_SETTINGS_ID, "cooldown", ownerId),
            options: import_shared.APPEAL_LIMITS.cooldownChoices.map(
              (days) => (0, import_components.option)({
                label: cooldownLabel(days),
                value: String(days),
                selected: days === settings.cooldownDays
              })
            )
          })
        )
      }
    ],
    actions: [(0, import_settingsScreen.switchAction)(settings.enabled, settings.channelId !== null && settings.dashboard)],
    footer: "A banned member signs in to the dashboard and writes an appeal there. Staff with Ban Members accept or refuse it, and accepting lifts the ban."
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  appealDecisionText,
  appealPost,
  appealSettingsPanel
});
//# sourceMappingURL=appealPanel.util.js.map