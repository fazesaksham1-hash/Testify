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
var settingsScreen_util_exports = {};
__export(settingsScreen_util_exports, {
  channelValue: () => channelValue,
  roleValue: () => roleValue,
  settingsScreen: () => settingsScreen,
  statusDot: () => statusDot,
  switchAction: () => switchAction
});
module.exports = __toCommonJS(settingsScreen_util_exports);
var import_discord = require("discord.js");
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
var import_containers = require("../discord/containers.util.js");
function switchAction(enabled, ready) {
  return {
    action: "toggle",
    label: enabled ? "Turn off" : "Turn on",
    style: enabled ? import_discord.ButtonStyle.Danger : import_discord.ButtonStyle.Success,
    ...ready === void 0 ? {} : { disabled: !enabled && !ready }
  };
}
function control(id, action, ownerId) {
  return (0, import_button.customId)(id, action.action, ...action.args ?? [], ownerId);
}
function toButton(id, action, ownerId) {
  return (0, import_components.button)({
    id: control(id, action, ownerId),
    label: action.label,
    ...action.style !== void 0 ? { style: action.style } : {},
    ...action.emoji !== void 0 ? { emoji: action.emoji } : {},
    ...action.disabled !== void 0 ? { disabled: action.disabled } : {}
  });
}
function settingsScreen(options) {
  const parts = [(0, import_containers.text)(`## ${options.title}
${options.status}`)];
  if (options.note !== void 0) parts.push((0, import_containers.text)(`-# ${options.note}`));
  const rows = options.rows ?? [];
  if (rows.length > 0) {
    parts.push((0, import_containers.divider)());
    for (const entry of rows) {
      const line = `**${entry.label}**
${entry.value}`;
      parts.push(
        entry.action === void 0 ? (0, import_containers.text)(line) : (0, import_containers.sectionWithButton)(line, toButton(options.id, entry.action, options.ownerId))
      );
    }
  }
  const pickers = options.pickers ?? [];
  if (pickers.length > 0) {
    parts.push((0, import_containers.divider)());
    for (const [index, picker] of pickers.entries()) {
      if (index > 0) parts.push((0, import_containers.divider)({ spacer: true }));
      parts.push((0, import_containers.text)(`**${picker.label}**${picker.hint === void 0 ? "" : `
-# ${picker.hint}`}`), picker.control);
    }
  }
  const actions = options.actions ?? [];
  if (actions.length > 0) {
    parts.push((0, import_containers.divider)());
    for (let index = 0; index < actions.length; index += 5) {
      parts.push(
        (0, import_components.row)(...actions.slice(index, index + 5).map((action) => toButton(options.id, action, options.ownerId)))
      );
    }
  }
  if (options.footer !== void 0) parts.push((0, import_containers.text)(`-# ${options.footer}`));
  return (0, import_containers.containerMessage)((0, import_containers.container)({ category: options.category, parts }));
}
function statusDot(enabled) {
  return enabled ? "\u{1F7E2} On" : "\u{1F534} Off";
}
function channelValue(channelId) {
  return channelId === null || channelId === void 0 ? "_Not set_" : `<#${channelId}>`;
}
function roleValue(roleIds) {
  return roleIds.length === 0 ? "_None_" : roleIds.map((id) => `<@&${id}>`).join(" ");
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  channelValue,
  roleValue,
  settingsScreen,
  statusDot,
  switchAction
});
//# sourceMappingURL=settingsScreen.util.js.map