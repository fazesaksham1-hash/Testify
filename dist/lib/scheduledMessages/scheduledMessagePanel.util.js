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
var scheduledMessagePanel_util_exports = {};
__export(scheduledMessagePanel_util_exports, {
  scheduleEditor: () => scheduleEditor,
  scheduleHub: () => scheduleHub
});
module.exports = __toCommonJS(scheduledMessagePanel_util_exports);
var import_discord = require("discord.js");
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
var import_containers = require("../discord/containers.util.js");
var import_format = require("../format/format.util.js");
var import_scheduledMessages = require("./scheduledMessages.constants.js");
var import_scheduledMessages2 = require("./scheduledMessages.util.js");
var import_settingsScreen = require("../settings/settingsScreen.util.js");
var import_shared = require("@testify/shared");
const flat = (value) => value.replace(/\s+/g, " ");
function utc(iso) {
  return `${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC`;
}
function when(iso) {
  const at = new Date(iso);
  return `${(0, import_format.discordTime)(at, "f")} (${(0, import_format.discordTime)(at, "R")})`;
}
function scheduleHub(messages, ownerId, note) {
  const parts = [
    (0, import_containers.text)(
      `## \u23F0 Scheduled messages
${messages.length === 0 ? "None yet. Use `/schedule add` to post a message later, once or every day or week." : `${String(messages.length)} of ${String(import_shared.SCHEDULE_LIMITS.maxPerGuild)}.`}`
    )
  ];
  if (note !== void 0) parts.push((0, import_containers.text)(`-# ${note}`));
  if (messages.length > 0) {
    parts.push(
      (0, import_containers.divider)(),
      (0, import_containers.text)(
        messages.map(
          (entry, index) => `${String(index + 1)}. <#${entry.channelId}> \xB7 ${when(entry.nextAt)} \xB7 ${import_scheduledMessages2.REPEAT_LABELS[entry.repeat]}
-# ${(0, import_format.escapeMarkdown)((0, import_format.truncate)(flat(entry.message), 80))}`
        ).join("\n")
      ),
      (0, import_components.row)(
        (0, import_components.select)({
          id: (0, import_button.customId)(import_scheduledMessages.SCHEDULE_PANEL_ID, "open", ownerId),
          placeholder: "Choose one to change or delete\u2026",
          options: messages.map(
            (entry) => (0, import_components.option)({
              label: (0, import_format.truncate)(flat(entry.message), 100),
              value: entry.id,
              description: `${import_scheduledMessages2.REPEAT_LABELS[entry.repeat]} \xB7 next ${utc(entry.nextAt)}`
            })
          )
        })
      )
    );
  }
  parts.push((0, import_containers.text)("-# Every post pings nobody, so a mention in it is shown but nobody is notified."));
  return (0, import_containers.withoutPings)((0, import_containers.containerMessage)((0, import_containers.container)({ category: "settings", parts })));
}
function scheduleEditor(state, ownerId) {
  const { schedule } = state;
  const args = [schedule.id];
  const rows = [
    { label: "Next post", value: when(schedule.nextAt), action: { action: "time", label: "Change", args } },
    {
      label: "Repeats",
      value: import_scheduledMessages2.REPEAT_LABELS[schedule.repeat],
      action: { action: "repeat", label: "Change", args }
    },
    { label: "Message", value: (0, import_format.truncate)(schedule.message, 1e3), action: { action: "edit", label: "Edit", args } }
  ];
  if (!schedule.canSend) {
    rows.push({
      label: "\u26A0\uFE0F Cannot post",
      value: `I cannot post in <#${schedule.channelId}>, so this will be skipped. Give me Send Messages there, or move it.`
    });
  }
  const actions = state.confirmingDelete ? [
    { action: "delete-yes", label: "Delete it", style: import_discord.ButtonStyle.Danger, args },
    { action: "delete-no", label: "Keep it", args }
  ] : [
    { action: "delete", label: "Delete", style: import_discord.ButtonStyle.Danger, args },
    { action: "hub", label: "All scheduled messages" }
  ];
  return (0, import_containers.withoutPings)(
    (0, import_settingsScreen.settingsScreen)({
      id: import_scheduledMessages.SCHEDULE_PANEL_ID,
      ownerId,
      category: "settings",
      title: "\u23F0 Scheduled message",
      status: state.confirmingDelete ? "Delete this scheduled message? It will not be posted." : `Posts in <#${schedule.channelId}>. Every change applies the moment you make it.`,
      ...state.note !== void 0 ? { note: state.note } : {},
      rows,
      pickers: [
        {
          label: "Posted in",
          control: (0, import_components.row)(
            (0, import_components.channelSelect)({
              id: (0, import_button.customId)(import_scheduledMessages.SCHEDULE_PANEL_ID, "channel", schedule.id, ownerId),
              placeholder: "Channel to post in\u2026",
              defaultChannelIds: [schedule.channelId]
            })
          )
        }
      ],
      actions
    })
  );
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  scheduleEditor,
  scheduleHub
});
//# sourceMappingURL=scheduledMessagePanel.util.js.map