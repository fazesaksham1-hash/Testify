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
var autoRolePanel_util_exports = {};
__export(autoRolePanel_util_exports, {
  autoRolePanel: () => autoRolePanel
});
module.exports = __toCommonJS(autoRolePanel_util_exports);
var import_discord = require("discord.js");
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
var import_settings = require("./settings.constants.js");
var import_settingsScreen = require("./settingsScreen.util.js");
function autoRolePanel(state, ownerId) {
  const unusable = state.unusable ?? [];
  return (0, import_settingsScreen.settingsScreen)({
    id: import_settings.AUTOROLE_PANEL_ID,
    ownerId,
    category: "settings",
    title: "\u{1F3AD} Auto-roles",
    status: state.roleIds.length === 0 ? "New members are given nothing yet. Pick the roles below." : `New members are given ${(0, import_settingsScreen.roleValue)(state.roleIds)}.`,
    ...state.note !== void 0 ? { note: state.note } : {},
    rows: unusable.length === 0 ? [] : [
      {
        label: "\u26A0\uFE0F I cannot assign these",
        value: `${(0, import_settingsScreen.roleValue)(unusable)}
Move my role above them in Server Settings \u2192 Roles, or deselect them.`
      }
    ],
    pickers: [
      {
        label: "Roles given on join",
        hint: "What is ticked is what new members get \u2014 deselect a role to stop giving it.",
        control: (0, import_components.row)(
          (0, import_components.roleSelect)({
            id: (0, import_button.customId)(import_settings.AUTOROLE_PANEL_ID, "roles", ownerId),
            placeholder: "Roles to give new members\u2026",
            minValues: 0,
            maxValues: import_settings.MAX_AUTO_ROLES,
            defaultRoleIds: state.roleIds
          })
        )
      }
    ],
    actions: [
      {
        action: "clear",
        label: "Give nothing",
        style: import_discord.ButtonStyle.Danger,
        disabled: state.roleIds.length === 0
      }
    ],
    footer: "Applied the moment someone joins. Integration-managed roles cannot be given out."
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  autoRolePanel
});
//# sourceMappingURL=autoRolePanel.util.js.map