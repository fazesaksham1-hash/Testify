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
var autoResponderPanel_util_exports = {};
__export(autoResponderPanel_util_exports, {
  autoResponderEditor: () => autoResponderEditor,
  autoResponderHub: () => autoResponderHub
});
module.exports = __toCommonJS(autoResponderPanel_util_exports);
var import_discord = require("discord.js");
var import_button = require("../../core/button.js");
var import_autoResponders = require("./autoResponders.constants.js");
var import_autoResponders2 = require("./autoResponders.util.js");
var import_components = require("../discord/components.util.js");
var import_containers = require("../discord/containers.util.js");
var import_format = require("../format/format.util.js");
var import_settingsScreen = require("../settings/settingsScreen.util.js");
var import_shared = require("@testify/shared");
function preview(value, max) {
  return (0, import_format.escapeMarkdown)((0, import_format.truncate)(value.replace(/\s+/g, " "), max));
}
function autoResponderHub(responders, ownerId, note) {
  const full = responders.length >= import_shared.AUTO_RESPONDER_LIMITS.maxPerGuild;
  const parts = [
    (0, import_containers.text)(
      `## \u{1F4AC} Auto-responders
${responders.length === 0 ? "None yet. Add one, and it answers the words you choose with the reply you write." : `${String(responders.length)} of ${String(import_shared.AUTO_RESPONDER_LIMITS.maxPerGuild)}.`}`
    )
  ];
  if (note !== void 0) parts.push((0, import_containers.text)(`-# ${note}`));
  if (responders.length > 0) {
    parts.push(
      (0, import_containers.divider)(),
      (0, import_containers.text)(
        responders.map(
          (responder, index) => `${String(index + 1)}. **${preview(responder.trigger, 40)}** \u2192 ${preview(responder.reply, 50)}`
        ).join("\n")
      ),
      (0, import_components.row)(
        (0, import_components.select)({
          id: (0, import_button.customId)(import_autoResponders.AUTO_RESPONDER_PANEL_ID, "open", ownerId),
          placeholder: "Choose one to change or delete\u2026",
          options: responders.map(
            (responder) => (0, import_components.option)({
              label: (0, import_format.truncate)(responder.trigger, 100),
              value: responder.id,
              description: (0, import_format.truncate)(responder.reply.replace(/\s+/g, " "), 100)
            })
          )
        })
      )
    );
  }
  parts.push(
    (0, import_components.row)(
      (0, import_components.button)({
        id: (0, import_button.customId)(import_autoResponders.AUTO_RESPONDER_PANEL_ID, "new", ownerId),
        label: "New auto-responder",
        emoji: "\u2795",
        style: import_discord.ButtonStyle.Success,
        disabled: full
      })
    ),
    (0, import_containers.text)(
      full ? "-# That is as many as a server can keep. Delete one to add another." : `-# They answer members, never bots, at most once every ${(0, import_format.formatDurationLong)(import_autoResponders2.ANSWER_EVERY_MS)} in a channel, and never ping anybody.`
    )
  );
  return (0, import_containers.withoutPings)((0, import_containers.containerMessage)((0, import_containers.container)({ category: "settings", parts })));
}
function autoResponderEditor(state, ownerId) {
  const { responder } = state;
  const args = [responder.id];
  const actions = state.confirmingDelete ? [
    { action: "delete-yes", label: "Delete it", style: import_discord.ButtonStyle.Danger, args },
    { action: "delete-no", label: "Keep it", args }
  ] : [
    { action: "delete", label: "Delete", style: import_discord.ButtonStyle.Danger, args },
    { action: "hub", label: "All auto-responders" }
  ];
  return (0, import_containers.withoutPings)(
    (0, import_settingsScreen.settingsScreen)({
      id: import_autoResponders.AUTO_RESPONDER_PANEL_ID,
      ownerId,
      category: "settings",
      title: "\u{1F4AC} Auto-responder",
      status: state.confirmingDelete ? "Delete this auto-responder? It stops answering straight away." : "Every change applies the moment you make it.",
      ...state.note !== void 0 ? { note: state.note } : {},
      rows: [
        {
          label: "Answers",
          value: (0, import_format.escapeMarkdown)(responder.trigger),
          action: { action: "edit", label: "Edit", args }
        },
        {
          label: "Matches",
          value: import_autoResponders2.MATCH_LABELS[responder.match],
          action: { action: "match", label: "Change", args }
        },
        { label: "Replies with", value: (0, import_format.truncate)(responder.reply, 1e3) }
      ],
      actions
    })
  );
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  autoResponderEditor,
  autoResponderHub
});
//# sourceMappingURL=autoResponderPanel.util.js.map