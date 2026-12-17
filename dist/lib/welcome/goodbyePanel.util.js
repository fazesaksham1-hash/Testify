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
var goodbyePanel_util_exports = {};
__export(goodbyePanel_util_exports, {
  goodbyePanel: () => goodbyePanel
});
module.exports = __toCommonJS(goodbyePanel_util_exports);
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
var import_containers = require("../discord/containers.util.js");
var import_settingsScreen = require("../settings/settingsScreen.util.js");
var import_welcome = require("./welcome.constants.js");
var import_welcome2 = require("./welcome.util.js");
var import_shared = require("@testify/shared");
const STYLE_LABELS = { text: "Plain message", embed: "Embed" };
function goodbyePanel(settings, ownerId, note) {
  const status = settings.enabled ? `${(0, import_settingsScreen.statusDot)(true)} \u2014 a goodbye is posted in <#${settings.channelId ?? ""}> when somebody leaves.` : settings.channelId === null ? `${(0, import_settingsScreen.statusDot)(false)} \u2014 pick a channel below, then turn it on.` : `${(0, import_settingsScreen.statusDot)(false)} \u2014 nobody is said goodbye to yet.`;
  const placeholders = import_shared.WELCOME_PLACEHOLDERS.map(
    (token) => `\`${token}\` ${import_welcome2.PLACEHOLDER_HELP[token].toLowerCase()}`
  ).join(" \xB7 ");
  return (0, import_containers.withoutPings)(
    (0, import_settingsScreen.settingsScreen)({
      id: import_welcome.GOODBYE_PANEL_ID,
      ownerId,
      category: "settings",
      title: "\u{1F44B} Goodbye messages",
      status,
      ...note !== void 0 ? { note } : {},
      rows: [
        { label: "The message", value: `>>> ${settings.message}`, action: { action: "edit", label: "Edit" } },
        {
          label: "Sent as",
          value: STYLE_LABELS[settings.style],
          action: {
            action: "style",
            label: settings.style === "text" ? "Use an embed" : "Use a plain message",
            args: [settings.style === "text" ? "embed" : "text"]
          }
        },
        ...settings.channelId !== null && !settings.canSend ? [{ label: "\u26A0\uFE0F I cannot post there", value: "Let me send messages in that channel, or pick another." }] : []
      ],
      pickers: [
        {
          label: "Posted in",
          hint: "Where the goodbye goes when somebody leaves the server.",
          control: (0, import_components.row)(
            (0, import_components.channelSelect)({
              id: (0, import_button.customId)(import_welcome.GOODBYE_PANEL_ID, "channel", ownerId),
              placeholder: "Channel for goodbyes\u2026",
              ...settings.channelId === null ? {} : { defaultChannelIds: [settings.channelId] }
            })
          )
        }
      ],
      actions: [{ action: "preview", label: "Preview" }, (0, import_settingsScreen.switchAction)(settings.enabled, settings.channelId !== null)],
      footer: `Placeholders: ${placeholders}. Nobody is pinged, because the member has already left.`
    })
  );
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  goodbyePanel
});
//# sourceMappingURL=goodbyePanel.util.js.map