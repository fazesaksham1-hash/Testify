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
var modmailPanel_util_exports = {};
__export(modmailPanel_util_exports, {
  closedNotice: () => closedNotice,
  modmailSettingsPanel: () => modmailSettingsPanel,
  offerPanel: () => offerPanel,
  openedNotice: () => openedNotice,
  openingPost: () => openingPost,
  staffSignature: () => staffSignature,
  threadName: () => threadName,
  writePanel: () => writePanel
});
module.exports = __toCommonJS(modmailPanel_util_exports);
var import_discord = require("discord.js");
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
var import_containers = require("../discord/containers.util.js");
var import_format = require("../format/format.util.js");
var import_modmail = require("./modmail.constants.js");
var import_settingsScreen = require("../settings/settingsScreen.util.js");
var import_shared = require("@testify/shared");
function threadName(username) {
  return `\u{1F4EC} ${username}`.slice(0, 100);
}
function openingPost(conversation, firstMessage, pingRoleId) {
  const ping = pingRoleId === null ? "" : `<@&${pingRoleId}> `;
  const parts = [
    (0, import_containers.text)(`## \u{1F4EC} Mod mail
${ping}<@${conversation.userId}> (${conversation.username}) \xB7 ${conversation.userId}`),
    (0, import_containers.text)((0, import_format.blockquote)(firstMessage)),
    (0, import_containers.divider)(),
    (0, import_containers.text)(
      `-# Everything you write in this thread is sent to them, except a message starting with \`${import_shared.MODMAIL_NOTE_PREFIX}\`, which stays here. Opened ${(0, import_format.discordTime)(conversation.createdAt, "R")}.`
    ),
    (0, import_components.row)((0, import_components.button)({ id: (0, import_button.customId)(import_modmail.MODMAIL_ID, "close", conversation.id), label: "Close", style: import_discord.ButtonStyle.Danger }))
  ];
  return (0, import_containers.containerMessage)((0, import_containers.container)({ category: "moderation", parts }));
}
function writePanel(guildName, guildId, userId) {
  return (0, import_containers.containerMessage)(
    (0, import_containers.container)({
      category: "moderation",
      parts: [
        (0, import_containers.text)(
          `## \u{1F4EC} Write to the staff of ${guildName}
Only they read it. Their replies come to you in a direct message, and anything you send me there goes back to them until one of you closes it.`
        ),
        (0, import_components.row)((0, import_components.button)({ id: (0, import_button.customId)(import_modmail.MODMAIL_ID, "write", guildId, userId), label: "Write to the staff", emoji: "\u270F\uFE0F" }))
      ]
    })
  );
}
function offerPanel(servers, userId) {
  return (0, import_containers.containerMessage)(
    (0, import_containers.container)({
      category: "moderation",
      parts: [
        (0, import_containers.text)(
          "## \u{1F4EC} Write to a server's staff?\nPick the server and write your message. Its staff get it in a private thread, and their replies come back here."
        ),
        (0, import_components.row)(
          (0, import_components.select)({
            id: (0, import_button.customId)(import_modmail.MODMAIL_ID, "pick", userId),
            placeholder: "Choose a server\u2026",
            options: servers.map((server) => (0, import_components.option)({ label: server.name.slice(0, 100), value: server.id }))
          })
        )
      ]
    })
  );
}
function openedNotice(guildName, conversationId, userId) {
  return (0, import_containers.containerMessage)(
    (0, import_containers.container)({
      category: "moderation",
      parts: [
        (0, import_containers.text)(
          `## \u{1F4EC} Sent to the staff of ${guildName}
Everything you send me here now goes to them, and their replies come back here, until one of you closes it.`
        ),
        (0, import_components.row)(
          (0, import_components.button)({
            id: (0, import_button.customId)(import_modmail.MODMAIL_ID, "close-own", conversationId, userId),
            label: "Close",
            style: import_discord.ButtonStyle.Secondary
          })
        )
      ]
    })
  );
}
function closedNotice() {
  return (0, import_containers.containerMessage)(
    (0, import_containers.container)({
      category: "moderation",
      parts: [(0, import_containers.text)("\u{1F4EC} Closed. Write to me again whenever you want to start a new one.")]
    })
  );
}
function staffSignature(guildName, staffName, anonymous) {
  return anonymous ? `**Staff of ${guildName}**` : `**${staffName}** \xB7 staff of ${guildName}`;
}
function modmailSettingsPanel(settings, ownerId, note) {
  const status = settings.enabled ? `${(0, import_settingsScreen.statusDot)(true)} \u2014 members can write to staff, in threads in <#${settings.channelId ?? ""}>.` : settings.channelId === null ? `${(0, import_settingsScreen.statusDot)(false)} \u2014 pick a channel below, then turn it on.` : `${(0, import_settingsScreen.statusDot)(false)} \u2014 members cannot write to staff yet.`;
  return (0, import_settingsScreen.settingsScreen)({
    id: import_modmail.MODMAIL_SETTINGS_ID,
    ownerId,
    category: "moderation",
    title: "\u{1F4EC} Mod mail",
    status,
    ...note !== void 0 ? { note } : {},
    rows: [
      { label: "Open conversations", value: String(settings.open) },
      ...settings.channelId !== null && !settings.canUse ? [
        {
          label: "\u26A0\uFE0F I cannot work there",
          value: "Let me send messages, create public threads and manage threads in that channel."
        }
      ] : []
    ],
    pickers: [
      {
        label: "Threads go in",
        hint: "Each conversation gets a thread here. Keep the channel to staff.",
        control: (0, import_components.row)(
          (0, import_components.channelSelect)({
            id: (0, import_button.customId)(import_modmail.MODMAIL_SETTINGS_ID, "channel", ownerId),
            placeholder: "Channel for mod mail\u2026",
            ...settings.channelId === null ? {} : { defaultChannelIds: [settings.channelId] }
          })
        )
      },
      {
        label: "Ping when one opens",
        hint: "Leave it empty to ping nobody.",
        control: (0, import_components.row)(
          (0, import_components.roleSelect)({
            id: (0, import_button.customId)(import_modmail.MODMAIL_SETTINGS_ID, "ping", ownerId),
            placeholder: "Nobody",
            minValues: 0,
            ...settings.pingRoleId === null ? {} : { defaultRoleIds: [settings.pingRoleId] }
          })
        )
      },
      {
        label: "Replies are signed",
        control: (0, import_components.row)(
          (0, import_components.select)({
            id: (0, import_button.customId)(import_modmail.MODMAIL_SETTINGS_ID, "signed", ownerId),
            options: [
              (0, import_components.option)({ label: "With the staff member's name", value: "named", selected: !settings.anonymous }),
              (0, import_components.option)({ label: "As the server's staff", value: "anonymous", selected: settings.anonymous })
            ]
          })
        )
      }
    ],
    actions: [(0, import_settingsScreen.switchAction)(settings.enabled, settings.channelId !== null)],
    footer: `Members start with /modmail open, or by messaging me directly. Staff need Manage Messages to close one.`
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  closedNotice,
  modmailSettingsPanel,
  offerPanel,
  openedNotice,
  openingPost,
  staffSignature,
  threadName,
  writePanel
});
//# sourceMappingURL=modmailPanel.util.js.map