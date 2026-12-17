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
var reminderPanel_util_exports = {};
__export(reminderPanel_util_exports, {
  canPingHere: () => canPingHere,
  deliveredText: () => deliveredText,
  reminderCancelled: () => reminderCancelled,
  reminderConfirm: () => reminderConfirm,
  reminderList: () => reminderList
});
module.exports = __toCommonJS(reminderPanel_util_exports);
var import_discord = require("discord.js");
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
var import_containers = require("../discord/containers.util.js");
var import_format = require("../format/format.util.js");
var import_reminders = require("./reminders.constants.js");
function shortened(value, limit) {
  const line = value.replace(/\s+/g, " ");
  return line.length <= limit ? line : `${line.slice(0, limit - 1)}\u2026`;
}
function canPingHere(reminder) {
  return reminder.guildId !== null && reminder.channelId !== null;
}
function whereLine(reminder) {
  return reminder.deliver === "dm" || !canPingHere(reminder) ? "by direct message" : `with a ping in <#${reminder.channelId ?? ""}>`;
}
function reminderConfirm(reminder, ownerId, note) {
  const due = reminder.dueAt;
  const parts = [
    (0, import_containers.text)(
      `## \u23F0 Reminder set
I will remind you ${(0, import_format.discordTime)(due, "R")} (${(0, import_format.discordTime)(due, "f")}), ${whereLine(reminder)}.`
    ),
    (0, import_containers.text)((0, import_format.blockquote)(reminder.text))
  ];
  if (note !== void 0) parts.push((0, import_containers.text)(`-# ${note}`));
  const controls = [
    (0, import_components.button)({
      id: (0, import_button.customId)(import_reminders.REMINDER_ID, "cancel", reminder.id, ownerId),
      label: "Cancel it",
      style: import_discord.ButtonStyle.Danger
    })
  ];
  if (canPingHere(reminder)) {
    controls.unshift(
      (0, import_components.button)({
        id: (0, import_button.customId)(import_reminders.REMINDER_ID, "deliver", reminder.id, ownerId),
        label: reminder.deliver === "dm" ? "Ping me here instead" : "DM me instead"
      })
    );
  }
  parts.push((0, import_components.row)(...controls), (0, import_containers.text)("-# `/remind list` shows every reminder you have."));
  return (0, import_containers.withoutPings)((0, import_containers.containerMessage)((0, import_containers.container)({ category: "community", parts })));
}
function reminderCancelled(reminder) {
  return (0, import_containers.withoutPings)(
    (0, import_containers.containerMessage)(
      (0, import_containers.container)({ category: "community", parts: [(0, import_containers.text)(`## \u23F0 Reminder cancelled
${(0, import_format.blockquote)(reminder.text)}`)] })
    )
  );
}
function pageCountOf(total) {
  return Math.max(1, Math.ceil(total / import_reminders.REMINDER_LIMITS.perPage));
}
function reminderList(reminders, page, ownerId, note) {
  const pages = pageCountOf(reminders.length);
  const shown = Math.min(Math.max(0, page), pages - 1);
  const parts = [
    (0, import_containers.text)(
      `## \u23F0 Your reminders
${reminders.length === 0 ? "None. Set one with `/remind me`, such as `/remind me in:2h about:check the oven`." : `${String(reminders.length)} of ${String(import_reminders.REMINDER_LIMITS.maxActive)}, soonest first.`}`
    )
  ];
  if (note !== void 0) parts.push((0, import_containers.text)(`-# ${note}`));
  const start = shown * import_reminders.REMINDER_LIMITS.perPage;
  for (const reminder of reminders.slice(start, start + import_reminders.REMINDER_LIMITS.perPage)) {
    parts.push(
      (0, import_containers.sectionWithButton)(
        `**${(0, import_format.discordTime)(reminder.dueAt, "R")}** \xB7 ${whereLine(reminder)}
${shortened(reminder.text, 120)}`,
        (0, import_components.button)({ id: (0, import_button.customId)(import_reminders.REMINDER_ID, "drop", reminder.id, shown, ownerId), label: "Cancel" })
      )
    );
  }
  if (pages > 1) parts.push((0, import_components.navRow)(import_reminders.REMINDER_ID, shown, pages, ownerId));
  return (0, import_containers.withoutPings)((0, import_containers.containerMessage)((0, import_containers.container)({ category: "community", parts })));
}
function deliveredText(reminder, where) {
  const set = (0, import_format.discordTime)(reminder.createdAt, "R");
  const lines = [
    where === "channel" ? `\u23F0 <@${reminder.userId}>, you asked me to remind you ${set}:` : `\u23F0 You asked me to remind you ${set}:`,
    (0, import_format.blockquote)(reminder.text)
  ];
  if (where === "dm" && reminder.guildId !== null && reminder.channelId !== null) {
    lines.push(`-# Set in https://discord.com/channels/${reminder.guildId}/${reminder.channelId}`);
  }
  return lines.join("\n");
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  canPingHere,
  deliveredText,
  reminderCancelled,
  reminderConfirm,
  reminderList
});
//# sourceMappingURL=reminderPanel.util.js.map