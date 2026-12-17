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
var voiceStatsPanel_util_exports = {};
__export(voiceStatsPanel_util_exports, {
  voiceStatsPanel: () => voiceStatsPanel
});
module.exports = __toCommonJS(voiceStatsPanel_util_exports);
var import_discord = require("discord.js");
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
var import_settings = require("./settings.constants.js");
var import_settingsScreen = require("./settingsScreen.util.js");
const VOICE_TYPES = [import_discord.ChannelType.GuildVoice, import_discord.ChannelType.GuildStageVoice];
function voiceStatsPanel(state, ownerId) {
  const off = state.memberChannelId === null && state.botChannelId === null;
  return (0, import_settingsScreen.settingsScreen)({
    id: import_settings.VOICESTATS_PANEL_ID,
    ownerId,
    category: "settings",
    title: "\u{1F4CA} Voice counters",
    status: off ? "No counters yet. Pick a voice channel and I will keep its name up to date." : "The channel names below are rewritten whenever the counts change.",
    ...state.note !== void 0 ? { note: state.note } : {},
    rows: off ? [] : [
      { label: "Members", value: (0, import_settingsScreen.channelValue)(state.memberChannelId) },
      { label: "Bots", value: (0, import_settingsScreen.channelValue)(state.botChannelId) }
    ],
    pickers: [
      {
        label: "\u{1F465} Member counter",
        hint: "This channel is renamed to the member count. Deselect it to stop.",
        control: (0, import_components.row)(
          (0, import_components.channelSelect)({
            id: (0, import_button.customId)(import_settings.VOICESTATS_PANEL_ID, "members", ownerId),
            placeholder: "Voice channel for the member count\u2026",
            channelTypes: VOICE_TYPES,
            minValues: 0,
            ...state.memberChannelId !== null ? { defaultChannelIds: [state.memberChannelId] } : {}
          })
        )
      },
      {
        label: "\u{1F916} Bot counter",
        hint: "This one is renamed to how many bots are in the server.",
        control: (0, import_components.row)(
          (0, import_components.channelSelect)({
            id: (0, import_button.customId)(import_settings.VOICESTATS_PANEL_ID, "bots", ownerId),
            placeholder: "Voice channel for the bot count\u2026",
            channelTypes: VOICE_TYPES,
            minValues: 0,
            ...state.botChannelId !== null ? { defaultChannelIds: [state.botChannelId] } : {}
          })
        )
      }
    ],
    actions: [
      { action: "refresh", label: "Update now", disabled: off },
      { action: "off", label: "Turn off", style: import_discord.ButtonStyle.Danger, disabled: off }
    ],
    footer: "Discord rate-limits channel renames to twice every ten minutes, so counts lag a little."
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  voiceStatsPanel
});
//# sourceMappingURL=voiceStatsPanel.util.js.map