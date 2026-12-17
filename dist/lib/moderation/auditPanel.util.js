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
var auditPanel_util_exports = {};
__export(auditPanel_util_exports, {
  auditPanel: () => auditPanel,
  auditSavedPanel: () => auditSavedPanel,
  collapseEnabled: () => import_shared.collapseEnabled,
  decodeDraft: () => decodeDraft,
  decodeEvents: () => decodeEvents,
  encodeEvents: () => encodeEvents,
  hasUnsavedChanges: () => hasUnsavedChanges,
  isAuditEvent: () => import_shared.isAuditEvent,
  resolveEnabled: () => import_shared.resolveEnabled
});
module.exports = __toCommonJS(auditPanel_util_exports);
var import_discord = require("discord.js");
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
var import_containers = require("../discord/containers.util.js");
var import_auditLabels = require("./auditLabels.util.js");
var import_moderation = require("./moderation.constants.js");
var import_shared = require("@testify/shared");
const NO_CHANNEL = "-";
function encodeEvents(events) {
  let mask = 0;
  for (const event of events) mask |= 1 << import_shared.AUDIT_EVENTS.indexOf(event);
  return mask.toString(36);
}
function decodeEvents(token) {
  const mask = Number.parseInt(token, 36);
  if (Number.isNaN(mask) || mask <= 0) return [];
  return import_shared.AUDIT_EVENTS.filter((_, index) => (mask & 1 << index) !== 0);
}
function decodeDraft(args) {
  const [channelId = NO_CHANNEL, events = "0"] = args;
  return { channelId: channelId === NO_CHANNEL ? null : channelId, events: decodeEvents(events) };
}
function hasUnsavedChanges(saved, draft) {
  if (saved.channelId !== draft.channelId) return true;
  const stored = (0, import_shared.resolveEnabled)(saved.enabled);
  return stored.length !== draft.events.length || draft.events.some((event) => !stored.includes(event));
}
function labelsOf(events) {
  return events.map((event) => import_auditLabels.AUDIT_EVENT_LABELS[event].label).join(", ");
}
function controlId(action, state, ownerId) {
  const events = encodeEvents((0, import_shared.resolveEnabled)(state.enabled));
  return (0, import_button.customId)(import_moderation.AUDIT_PANEL_ID, action, state.channelId ?? NO_CHANNEL, events, ownerId);
}
function summary(state) {
  if (state.channelId === null) {
    return `## \u{1F4CB} Audit logging
Pick a channel below to start logging server events.
-# ${import_shared.AUDIT_EVENTS.length} event types available`;
  }
  const active = (0, import_shared.resolveEnabled)(state.enabled);
  const scope = state.enabled.includes("all") ? "**every event**" : `**${active.length}** of ${import_shared.AUDIT_EVENTS.length}`;
  if (state.dirty === true) {
    return `## \u{1F4CB} Audit logging
Ready to log ${scope} to <#${state.channelId}>.
-# \u26A0\uFE0F Nothing is saved yet \u2014 press **Save** to apply these changes.`;
  }
  return `## \u{1F4CB} Audit logging
Logging ${scope} to <#${state.channelId}>.
` + (active.length === 0 ? "-# \u26A0\uFE0F No events selected, so nothing will be logged." : `-# ${labelsOf(active)}`);
}
function auditPanel(state, ownerId) {
  const active = (0, import_shared.resolveEnabled)(state.enabled);
  const noChannel = state.channelId === null;
  return (0, import_containers.containerMessage)(
    (0, import_containers.container)({
      category: "settings",
      parts: [
        (0, import_containers.text)(summary(state)),
        ...typeof state.hint === "string" ? [(0, import_containers.text)(`-# ${state.hint}`)] : [],
        (0, import_containers.divider)(),
        (0, import_components.row)(
          (0, import_components.channelSelect)({
            id: controlId("channel", state, ownerId),
            placeholder: noChannel ? "Choose a log channel\u2026" : "Move the log somewhere else\u2026"
          })
        ),
        (0, import_components.selectRow)(
          (0, import_components.select)({
            id: controlId("events", state, ownerId),
            placeholder: "Choose which events to log\u2026",
            // Zero logs nothing without losing the configured channel.
            minValues: 0,
            maxValues: import_shared.AUDIT_EVENTS.length,
            disabled: noChannel,
            options: import_shared.AUDIT_EVENTS.map(
              (event) => (0, import_components.option)({
                label: import_auditLabels.AUDIT_EVENT_LABELS[event].label,
                value: event,
                description: import_auditLabels.AUDIT_EVENT_LABELS[event].describes,
                selected: active.includes(event)
              })
            )
          })
        ),
        (0, import_components.row)(
          (0, import_components.button)({
            id: controlId("save", state, ownerId),
            label: "Save",
            style: import_discord.ButtonStyle.Success,
            disabled: noChannel || state.dirty !== true
          }),
          (0, import_components.button)({
            id: controlId("all", state, ownerId),
            label: "Log everything",
            disabled: noChannel || active.length === import_shared.AUDIT_EVENTS.length
          }),
          (0, import_components.button)({
            id: controlId("none", state, ownerId),
            label: "Clear selection",
            disabled: noChannel || active.length === 0
          }),
          (0, import_components.button)({
            id: controlId("off", state, ownerId),
            label: "Turn off",
            style: import_discord.ButtonStyle.Danger,
            disabled: noChannel
          })
        )
      ]
    })
  );
}
function auditSavedPanel(state, ownerId) {
  const active = (0, import_shared.resolveEnabled)(state.enabled);
  const scope = state.enabled.includes("all") ? "**every event**" : `**${active.length}** of ${import_shared.AUDIT_EVENTS.length} event types`;
  const parts = active.length === 0 ? [
    (0, import_containers.text)(
      `## \u26A0\uFE0F Audit logging saved, but silent
No events are selected, so nothing will be logged to <#${state.channelId}>.
-# Press Edit to pick some, or Turn off to stop logging altogether.`
    )
  ] : [
    (0, import_containers.text)(`## \u2705 Audit logging is active
Sending ${scope} to <#${state.channelId}>.`),
    (0, import_containers.divider)(),
    (0, import_containers.text)(`**Now logging**
${labelsOf(active)}`)
  ];
  parts.push(
    (0, import_containers.divider)(),
    (0, import_components.row)(
      (0, import_components.button)({ id: controlId("edit", state, ownerId), label: "Edit", style: import_discord.ButtonStyle.Primary }),
      (0, import_components.button)({ id: controlId("off", state, ownerId), label: "Turn off", style: import_discord.ButtonStyle.Danger })
    )
  );
  return (0, import_containers.containerMessage)((0, import_containers.container)({ category: "settings", parts }));
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  auditPanel,
  auditSavedPanel,
  collapseEnabled,
  decodeDraft,
  decodeEvents,
  encodeEvents,
  hasUnsavedChanges,
  isAuditEvent,
  resolveEnabled
});
//# sourceMappingURL=auditPanel.util.js.map