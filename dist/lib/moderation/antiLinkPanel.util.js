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
var antiLinkPanel_util_exports = {};
__export(antiLinkPanel_util_exports, {
  BYPASS_PERMISSIONS: () => import_shared.BYPASS_PERMISSIONS,
  DEFAULT_BYPASS: () => import_shared.DEFAULT_BYPASS,
  antiLinkPanel: () => antiLinkPanel,
  isBypassPermission: () => import_shared.isBypassPermission
});
module.exports = __toCommonJS(antiLinkPanel_util_exports);
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
var import_format = require("../format/format.util.js");
var import_moderation = require("./moderation.constants.js");
var import_settingsScreen = require("../settings/settingsScreen.util.js");
var import_shared = require("@testify/shared");
function antiLinkPanel(state, ownerId) {
  return (0, import_settingsScreen.settingsScreen)({
    id: import_moderation.ANTILINK_PANEL_ID,
    ownerId,
    category: "settings",
    title: "\u{1F517} Link removal",
    status: state.enabled ? `Links posted by members without **${(0, import_format.humanisePermission)(state.bypass)}** are deleted, and the member is warned.` : "Members can post links freely. Turn it on below.",
    ...state.note !== void 0 ? { note: state.note } : {},
    pickers: [
      {
        label: "Bypass permission",
        hint: "Members holding this may post links. Everyone else has theirs removed.",
        control: (0, import_components.selectRow)(
          (0, import_components.select)({
            id: (0, import_button.customId)(import_moderation.ANTILINK_PANEL_ID, "bypass", ownerId),
            placeholder: "Who may still post links\u2026",
            disabled: !state.enabled,
            options: import_shared.BYPASS_PERMISSIONS.map(
              (permission) => (0, import_components.option)({
                label: (0, import_format.humanisePermission)(permission),
                value: permission,
                description: `Members with ${(0, import_format.humanisePermission)(permission)} are not filtered`,
                selected: permission === state.bypass
              })
            )
          })
        )
      }
    ],
    actions: [(0, import_settingsScreen.switchAction)(state.enabled)],
    footer: "Every removal is recorded as a warning, so repeat offenders are visible in `/warn list`."
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  BYPASS_PERMISSIONS,
  DEFAULT_BYPASS,
  antiLinkPanel,
  isBypassPermission
});
//# sourceMappingURL=antiLinkPanel.util.js.map