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
var birthdayPanel_util_exports = {};
__export(birthdayPanel_util_exports, {
  birthdaySettingsPanel: () => birthdaySettingsPanel
});
module.exports = __toCommonJS(birthdayPanel_util_exports);
var import_button = require("../../core/button.js");
var import_birthdays = require("./birthdays.constants.js");
var import_components = require("../discord/components.util.js");
var import_containers = require("../discord/containers.util.js");
var import_settingsScreen = require("../settings/settingsScreen.util.js");
function birthdaySettingsPanel(settings, shared, ownerId, note) {
  const status = settings.enabled ? `${(0, import_settingsScreen.statusDot)(true)} \u2014 birthdays are posted in <#${settings.channelId ?? ""}> on the day.` : settings.channelId === null ? `${(0, import_settingsScreen.statusDot)(false)} \u2014 pick a channel below, then turn it on.` : `${(0, import_settingsScreen.statusDot)(false)} \u2014 no birthdays are posted yet.`;
  return (0, import_containers.withoutPings)(
    (0, import_settingsScreen.settingsScreen)({
      id: import_birthdays.BIRTHDAY_PANEL_ID,
      ownerId,
      category: "settings",
      title: "\u{1F382} Birthdays",
      status,
      ...note !== void 0 ? { note } : {},
      rows: [
        { label: "The message", value: `>>> ${settings.message}`, action: { action: "edit", label: "Edit" } },
        {
          label: "Shared with this server",
          value: `${String(shared)} ${shared === 1 ? "member" : "members"}, each by running \`/birthday set\` here.`
        },
        ...settings.channelId !== null && !settings.canSend ? [{ label: "\u26A0\uFE0F I cannot post there", value: "Let me send messages in that channel, or pick another." }] : []
      ],
      pickers: [
        {
          label: "Posted in",
          hint: "Where a birthday is posted, on the day, in UTC.",
          control: (0, import_components.row)(
            (0, import_components.channelSelect)({
              id: (0, import_button.customId)(import_birthdays.BIRTHDAY_PANEL_ID, "channel", ownerId),
              placeholder: "Channel for birthdays\u2026",
              ...settings.channelId === null ? {} : { defaultChannelIds: [settings.channelId] }
            })
          )
        }
      ],
      actions: [(0, import_settingsScreen.switchAction)(settings.enabled, settings.channelId !== null)],
      footer: "Placeholders: `{user}` mentions them, `{username}` names them, `{server}` is this server. Only the member is pinged, and never their age, which is not kept."
    })
  );
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  birthdaySettingsPanel
});
//# sourceMappingURL=birthdayPanel.util.js.map