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
var countingPanel_util_exports = {};
__export(countingPanel_util_exports, {
  countingPanel: () => countingPanel
});
module.exports = __toCommonJS(countingPanel_util_exports);
var import_discord = require("discord.js");
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
var import_format = require("../format/format.util.js");
var import_settings = require("./settings.constants.js");
var import_settingsScreen = require("./settingsScreen.util.js");
function countingPanel(state, ownerId) {
  const off = state.channelId === null;
  return (0, import_settingsScreen.settingsScreen)({
    id: import_settings.COUNTING_PANEL_ID,
    ownerId,
    category: "settings",
    title: "\u{1F522} Counting",
    status: off ? "Not running yet. Pick a channel and members can start counting from **1**." : `Members are counting in ${(0, import_settingsScreen.channelValue)(state.channelId)}.`,
    ...state.note !== void 0 ? { note: state.note } : {},
    rows: off ? [] : [
      { label: "Next number", value: (0, import_format.formatNumber)(state.count + 1), action: { action: "reset", label: "Reset" } },
      {
        label: "Goal",
        value: (0, import_format.formatNumber)(state.goal),
        action: { action: "goal", label: "Change" }
      }
    ],
    pickers: [
      {
        label: "Counting channel",
        hint: "Where members count. Moving it keeps the current number.",
        control: (0, import_components.row)(
          (0, import_components.channelSelect)({
            id: (0, import_button.customId)(import_settings.COUNTING_PANEL_ID, "channel", ownerId),
            placeholder: off ? "Count in\u2026" : "Move counting somewhere else\u2026",
            ...state.channelId !== null ? { defaultChannelIds: [state.channelId] } : {}
          })
        )
      }
    ],
    actions: [{ action: "off", label: "Turn off", style: import_discord.ButtonStyle.Danger, disabled: off }],
    footer: "Nobody may count twice in a row, and a wrong number puts everyone back to 1."
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  countingPanel
});
//# sourceMappingURL=countingPanel.util.js.map