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
var ideaPanel_util_exports = {};
__export(ideaPanel_util_exports, {
  decisionText: () => decisionText,
  ideaPost: () => ideaPost,
  ideaSettingsPanel: () => ideaSettingsPanel
});
module.exports = __toCommonJS(ideaPanel_util_exports);
var import_discord = require("discord.js");
var import_theme = require("../../config/theme.js");
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
var import_containers = require("../discord/containers.util.js");
var import_format = require("../format/format.util.js");
var import_ideas = require("./ideas.constants.js");
var import_settingsScreen = require("../settings/settingsScreen.util.js");
const STATUS_WORD = {
  accepted: "\u2705 **Accepted**",
  declined: "\u274C **Declined**"
};
const STATUS_ACCENT = { accepted: import_theme.theme.colours.success, declined: import_theme.theme.colours.error };
function ideaStatusLine(idea) {
  if (idea.status === "open") return "\u{1F7E1} **Open** \u2014 vote with the buttons below.";
  const by = idea.decidedByName === null ? "" : ` by ${idea.decidedByName}`;
  const when = idea.decidedAt === null ? "" : ` ${(0, import_format.discordTime)(idea.decidedAt, "R")}`;
  const line = `${STATUS_WORD[idea.status]}${by}${when}`;
  return idea.reason === "" ? line : `${line}
${(0, import_format.blockquote)(idea.reason)}`;
}
function ideaPost(idea) {
  const open = idea.status === "open";
  const vote = (side, count, emoji) => (0, import_components.button)({ id: (0, import_button.customId)(import_ideas.IDEA_ID, side, idea.id), label: String(count), emoji, disabled: !open });
  const staff = open ? [
    (0, import_components.button)({ id: (0, import_button.customId)(import_ideas.IDEA_ID, "accept", idea.id), label: "Accept", style: import_discord.ButtonStyle.Success }),
    (0, import_components.button)({ id: (0, import_button.customId)(import_ideas.IDEA_ID, "decline", idea.id), label: "Decline", style: import_discord.ButtonStyle.Danger })
  ] : [
    (0, import_components.button)({
      id: (0, import_button.customId)(import_ideas.IDEA_ID, idea.status === "accepted" ? "decline" : "accept", idea.id),
      label: idea.status === "accepted" ? "Decline" : "Accept"
    }),
    (0, import_components.button)({ id: (0, import_button.customId)(import_ideas.IDEA_ID, "reopen", idea.id), label: "Reopen" })
  ];
  const parts = [
    (0, import_containers.text)(`## \u{1F4A1} Idea #${String(idea.number)}
${idea.text}`),
    (0, import_containers.text)(`-# From <@${idea.authorId}> (${idea.authorName}) \xB7 ${(0, import_format.discordTime)(idea.createdAt, "R")}`),
    (0, import_containers.divider)(),
    (0, import_containers.text)(ideaStatusLine(idea)),
    (0, import_components.row)(vote("up", idea.upVoters.length, "\u{1F44D}"), vote("down", idea.downVoters.length, "\u{1F44E}"), ...staff)
  ];
  return (0, import_containers.withoutPings)(
    (0, import_containers.containerMessage)(
      (0, import_containers.container)(
        idea.status === "open" ? { category: "community", parts } : { accent: STATUS_ACCENT[idea.status], parts }
      )
    )
  );
}
function decisionText(idea, guildName, link) {
  const verb = idea.status === "accepted" ? "accepted" : idea.status === "declined" ? "declined" : "reopened";
  const lines = [`\u{1F4A1} Your idea #${String(idea.number)} in **${guildName}** was ${verb}.`];
  if (idea.reason !== "") lines.push((0, import_format.blockquote)(idea.reason));
  if (link !== null) lines.push(`-# ${link}`);
  return lines.join("\n");
}
function ideaSettingsPanel(settings, ownerId, note) {
  const { counts } = settings;
  const status = settings.enabled ? `${(0, import_settingsScreen.statusDot)(true)} \u2014 ideas are posted in <#${settings.channelId ?? ""}>.` : settings.channelId === null ? `${(0, import_settingsScreen.statusDot)(false)} \u2014 pick a channel below, then turn it on.` : `${(0, import_settingsScreen.statusDot)(false)} \u2014 members cannot post ideas yet.`;
  return (0, import_settingsScreen.settingsScreen)({
    id: import_ideas.IDEA_SETTINGS_ID,
    ownerId,
    category: "community",
    title: "\u{1F4A1} Idea board",
    status,
    ...note !== void 0 ? { note } : {},
    rows: [
      {
        label: "Ideas so far",
        value: `${String(counts.open)} open \xB7 ${String(counts.accepted)} accepted \xB7 ${String(counts.declined)} declined`
      },
      ...settings.channelId !== null && !settings.canSend ? [{ label: "\u26A0\uFE0F I cannot post there", value: "Let me send messages in that channel, or pick another." }] : []
    ],
    pickers: [
      {
        label: "Posted in",
        hint: "Each idea becomes a post here, with buttons to vote on it.",
        control: (0, import_components.row)(
          (0, import_components.channelSelect)({
            id: (0, import_button.customId)(import_ideas.IDEA_SETTINGS_ID, "channel", ownerId),
            placeholder: "Channel for ideas\u2026",
            ...settings.channelId === null ? {} : { defaultChannelIds: [settings.channelId] }
          })
        )
      }
    ],
    actions: [(0, import_settingsScreen.switchAction)(settings.enabled, settings.channelId !== null)],
    footer: "Members post with `/idea submit`. Staff with Manage Server accept or decline them. `/suggest` is different: it goes to the bot's developers."
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  decisionText,
  ideaPost,
  ideaSettingsPanel
});
//# sourceMappingURL=ideaPanel.util.js.map