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
var starboardPanel_util_exports = {};
__export(starboardPanel_util_exports, {
  starLine: () => starLine,
  starboardPost: () => starboardPost,
  starboardSettingsPanel: () => starboardSettingsPanel,
  starsFrom: () => starsFrom
});
module.exports = __toCommonJS(starboardPanel_util_exports);
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
var import_embeds = require("../discord/embeds.util.js");
var import_settingsScreen = require("../settings/settingsScreen.util.js");
var import_starboard = require("./starboard.constants.js");
var import_shared = require("@testify/shared");
function starsFrom(voters, authorId, selfStar) {
  return voters.filter((voter) => !voter.bot && (selfStar || voter.id !== authorId)).length;
}
function starLine(stars, channelId) {
  return `${import_shared.STARBOARD_EMOJI} **${String(stars)}** \xB7 <#${channelId}>`;
}
function messageLink(message) {
  return `https://discord.com/channels/${message.guildId}/${message.channelId}/${message.messageId}`;
}
function starboardPost(message, stars) {
  return {
    content: starLine(stars, message.channelId),
    embeds: [
      (0, import_embeds.embed)({
        category: "community",
        author: {
          name: message.authorName,
          ...message.authorAvatar === null ? {} : { iconURL: message.authorAvatar }
        },
        ...message.content === "" ? {} : { description: message.content },
        ...message.imageUrl === null ? {} : { image: message.imageUrl },
        footer: `#${message.channelName}`
      })
    ],
    components: [(0, import_components.row)((0, import_components.linkButton)("Jump to message", messageLink(message)))],
    allowedMentions: { parse: [] }
  };
}
function starboardSettingsPanel(settings, ownerId, note) {
  const status = settings.enabled ? `${(0, import_settingsScreen.statusDot)(true)} \u2014 messages with ${String(settings.threshold)} ${import_shared.STARBOARD_EMOJI} are reposted in <#${settings.channelId ?? ""}>.` : settings.channelId === null ? `${(0, import_settingsScreen.statusDot)(false)} \u2014 pick a channel below, then turn it on.` : `${(0, import_settingsScreen.statusDot)(false)} \u2014 nothing is reposted yet.`;
  return (0, import_settingsScreen.settingsScreen)({
    id: import_starboard.STARBOARD_SETTINGS_ID,
    ownerId,
    category: "community",
    title: `${import_shared.STARBOARD_EMOJI} Starboard`,
    status,
    ...note !== void 0 ? { note } : {},
    rows: [
      {
        label: "Stars needed",
        value: `${String(settings.threshold)} ${import_shared.STARBOARD_EMOJI}`,
        action: { action: "threshold", label: "Change" }
      },
      {
        label: "The author's own star",
        value: settings.selfStar ? "Counts" : "Does not count",
        action: { action: "self", label: settings.selfStar ? "Stop counting it" : "Count it" }
      },
      { label: "Messages on the board", value: String(settings.posts) },
      ...settings.channelId !== null && !settings.canSend ? [{ label: "\u26A0\uFE0F I cannot post there", value: "Let me send messages in that channel, or pick another." }] : []
    ],
    pickers: [
      {
        label: "Reposted in",
        hint: "A channel for highlights. Stars on the board itself do not count.",
        control: (0, import_components.row)(
          (0, import_components.channelSelect)({
            id: (0, import_button.customId)(import_starboard.STARBOARD_SETTINGS_ID, "channel", ownerId),
            placeholder: "Channel for the starboard\u2026",
            ...settings.channelId === null ? {} : { defaultChannelIds: [settings.channelId] }
          })
        )
      }
    ],
    actions: [(0, import_settingsScreen.switchAction)(settings.enabled, settings.channelId !== null)],
    footer: `React with ${import_shared.STARBOARD_EMOJI} to a message. Deleting the original takes its repost down too, and a repost a moderator deletes stays off the board.`
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  starLine,
  starboardPost,
  starboardSettingsPanel,
  starsFrom
});
//# sourceMappingURL=starboardPanel.util.js.map