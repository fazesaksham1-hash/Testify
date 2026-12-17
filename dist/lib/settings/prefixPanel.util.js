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
var prefixPanel_util_exports = {};
__export(prefixPanel_util_exports, {
  checkPrefix: () => checkPrefix,
  prefixPanel: () => prefixPanel
});
module.exports = __toCommonJS(prefixPanel_util_exports);
var import_instance = require("../../config/instance.js");
var import_settings = require("./settings.constants.js");
var import_settingsScreen = require("./settingsScreen.util.js");
function checkPrefix(raw) {
  const value = raw.trim();
  if (value.length === 0) return { ok: false, reason: "The prefix cannot be empty." };
  if (value.length > import_settings.PREFIX_LIMITS.maxLength) {
    return { ok: false, reason: `Keep it to ${import_settings.PREFIX_LIMITS.maxLength} characters or fewer.` };
  }
  if (/\s/.test(value)) return { ok: false, reason: "A prefix cannot contain spaces \u2014 nothing would ever match it." };
  return { ok: true, value };
}
function prefixPanel(state, ownerId) {
  return (0, import_settingsScreen.settingsScreen)({
    id: import_settings.PREFIX_PANEL_ID,
    ownerId,
    category: "settings",
    title: "\u2328\uFE0F Text command prefix",
    status: state.isEnabled ? `Members can run commands with \`${state.prefix}help\` as well as \`/help\`.` : "Text commands are off here. Slash commands still work.",
    ...state.note !== void 0 ? { note: state.note } : {},
    rows: [
      { label: "Prefix", value: `\`${state.prefix}\``, action: { action: "edit", label: "Change" } },
      { label: "Text commands", value: (0, import_settingsScreen.statusDot)(state.isEnabled) }
    ],
    actions: [
      (0, import_settingsScreen.switchAction)(state.isEnabled),
      {
        action: "reset",
        label: `Reset to ${(0, import_instance.instanceConfig)().defaultPrefix}`,
        disabled: state.prefix === (0, import_instance.instanceConfig)().defaultPrefix
      }
    ],
    footer: "Mentioning the bot works as a prefix too, whatever this is set to."
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  checkPrefix,
  prefixPanel
});
//# sourceMappingURL=prefixPanel.util.js.map