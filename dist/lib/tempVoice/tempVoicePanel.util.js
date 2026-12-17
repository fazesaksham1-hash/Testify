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
var tempVoicePanel_util_exports = {};
__export(tempVoicePanel_util_exports, {
  tempVoiceSettingsPanel: () => tempVoiceSettingsPanel
});
module.exports = __toCommonJS(tempVoicePanel_util_exports);
var import_discord = require("discord.js");
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
var import_settingsScreen = require("../settings/settingsScreen.util.js");
var import_tempVoice = require("./tempVoice.constants.js");
var import_shared = require("@testify/shared");
function tempVoiceSettingsPanel(settings, ownerId, note) {
  const status = settings.enabled ? `${(0, import_settingsScreen.statusDot)(true)} \u2014 joining <#${settings.lobbyChannelId ?? ""}> makes a channel of your own.` : settings.lobbyChannelId === null ? `${(0, import_settingsScreen.statusDot)(false)} \u2014 pick a lobby below, or make one, then turn it on.` : `${(0, import_settingsScreen.statusDot)(false)} \u2014 joining the lobby does nothing yet.`;
  return (0, import_settingsScreen.settingsScreen)({
    id: import_tempVoice.TEMP_VOICE_SETTINGS_ID,
    ownerId,
    category: "community",
    title: "\u{1F50A} Join to create",
    status,
    ...note !== void 0 ? { note } : {},
    rows: [
      { label: "Lobby", value: (0, import_settingsScreen.channelValue)(settings.lobbyChannelId) },
      {
        label: "New channels go in",
        value: settings.categoryId === null ? "The lobby's own category" : (0, import_settingsScreen.channelValue)(settings.categoryId)
      },
      {
        label: "Named",
        value: `\`${settings.nameTemplate}\` \u2014 \`{user}\` becomes their name`,
        action: { action: "name", label: "Change" }
      },
      {
        label: "People per channel",
        value: settings.userLimit === 0 ? "No limit" : String(settings.userLimit),
        action: { action: "limit", label: "Change" }
      },
      { label: "Open right now", value: String(settings.active) },
      ...settings.canManage ? [] : [
        {
          label: "\u26A0\uFE0F I cannot make channels",
          value: "Give me Manage Channels and Move Members, or nothing will happen in the lobby."
        }
      ]
    ],
    pickers: [
      {
        label: "Lobby",
        hint: "The voice channel people join to get a channel of their own.",
        control: (0, import_components.row)(
          (0, import_components.channelSelect)({
            id: (0, import_button.customId)(import_tempVoice.TEMP_VOICE_SETTINGS_ID, "lobby", ownerId),
            placeholder: "Lobby voice channel\u2026",
            channelTypes: [import_discord.ChannelType.GuildVoice],
            ...settings.lobbyChannelId === null ? {} : { defaultChannelIds: [settings.lobbyChannelId] }
          })
        )
      },
      {
        label: "Category for new channels",
        hint: "Leave it empty to put them beside the lobby.",
        control: (0, import_components.row)(
          (0, import_components.channelSelect)({
            id: (0, import_button.customId)(import_tempVoice.TEMP_VOICE_SETTINGS_ID, "category", ownerId),
            placeholder: "Same category as the lobby",
            channelTypes: [import_discord.ChannelType.GuildCategory],
            minValues: 0,
            ...settings.categoryId === null ? {} : { defaultChannelIds: [settings.categoryId] }
          })
        )
      }
    ],
    actions: [
      (0, import_settingsScreen.switchAction)(settings.enabled, settings.lobbyChannelId !== null),
      {
        action: "make-lobby",
        label: `Make a "${import_shared.TEMP_VOICE_LOBBY_NAME}" lobby`,
        style: import_discord.ButtonStyle.Secondary,
        disabled: settings.lobbyChannelId !== null || !settings.canManage
      }
    ],
    footer: "Each channel is deleted once its last member leaves. When I have Manage Roles, its owner may rename it or set its limit."
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  tempVoiceSettingsPanel
});
//# sourceMappingURL=tempVoicePanel.util.js.map