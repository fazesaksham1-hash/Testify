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
var invitePanel_util_exports = {};
__export(invitePanel_util_exports, {
  inviteSettingsPanel: () => inviteSettingsPanel,
  standingLines: () => standingLines
});
module.exports = __toCommonJS(invitePanel_util_exports);
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
var import_format = require("../format/format.util.js");
var import_invites = require("./invites.constants.js");
var import_settingsScreen = require("../settings/settingsScreen.util.js");
function inviteSettingsPanel(settings, ownerId, note) {
  const status = !settings.canRead ? `${(0, import_settingsScreen.statusDot)(false)} \u2014 I need the Manage Server permission to see which invite each member used.` : settings.enabled ? `${(0, import_settingsScreen.statusDot)(true)} \u2014 each new member's invite is recorded${settings.logChannelId === null ? "." : `, and announced in <#${settings.logChannelId}>.`}` : `${(0, import_settingsScreen.statusDot)(false)} \u2014 joins are not being recorded.`;
  return (0, import_settingsScreen.settingsScreen)({
    id: import_invites.INVITE_SETTINGS_ID,
    ownerId,
    category: "community",
    title: "\u{1F4E8} Invite tracking",
    status,
    ...note !== void 0 ? { note } : {},
    rows: settings.logChannelId !== null && !settings.canSend ? [{ label: "\u26A0\uFE0F I cannot post there", value: "Let me send messages in that channel, or pick another." }] : [],
    pickers: [
      {
        label: "Announce joins in",
        hint: "Optional. Each join says whose invite it was. Nobody is pinged.",
        control: (0, import_components.row)(
          (0, import_components.channelSelect)({
            id: (0, import_button.customId)(import_invites.INVITE_SETTINGS_ID, "channel", ownerId),
            placeholder: "No announcements",
            minValues: 0,
            ...settings.logChannelId === null ? {} : { defaultChannelIds: [settings.logChannelId] }
          })
        )
      }
    ],
    actions: [(0, import_settingsScreen.switchAction)(settings.enabled, settings.canRead)],
    footer: "Counting starts when it is turned on; members who joined before then are not counted."
  });
}
function standingLines(top) {
  if (top.length === 0) return "Nobody has brought anybody in yet, as far as I have seen.";
  return top.map(
    (standing, index) => `**${String(index + 1)}.** <@${standing.inviterId}> \u2014 ${(0, import_format.formatNumber)(standing.joins - standing.left)} still here, ${(0, import_format.formatNumber)(standing.left)} left`
  ).join("\n");
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  inviteSettingsPanel,
  standingLines
});
//# sourceMappingURL=invitePanel.util.js.map