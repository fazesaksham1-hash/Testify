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
var verifyPanel_util_exports = {};
__export(verifyPanel_util_exports, {
  DEFAULT_VERIFY_MESSAGE: () => DEFAULT_VERIFY_MESSAGE,
  isReady: () => isReady,
  normaliseVerify: () => normaliseVerify,
  verifyPanel: () => verifyPanel
});
module.exports = __toCommonJS(verifyPanel_util_exports);
var import_discord = require("discord.js");
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
var import_containers = require("../discord/containers.util.js");
var import_format = require("../format/format.util.js");
var import_settings = require("./settings.constants.js");
const DEFAULT_VERIFY_MESSAGE = "Press the button below to verify yourself and unlock the rest of the server.";
function normaliseVerify(settings) {
  if (settings === null) {
    return { channelId: null, roleId: null, messageId: null, message: DEFAULT_VERIFY_MESSAGE, verifiedCount: 0 };
  }
  return {
    channelId: settings.channelId,
    roleId: settings.roleId,
    messageId: settings.messageId,
    // `?? ""` would render an empty panel, so a blank stored value falls back too.
    message: settings.message === void 0 || settings.message === "" ? DEFAULT_VERIFY_MESSAGE : settings.message,
    verifiedCount: settings.verifiedIds.length
  };
}
function isReady(config) {
  return config.channelId !== null && config.roleId !== null;
}
function control(action, ownerId) {
  return (0, import_button.customId)(import_settings.VERIFY_PANEL_ID, action, ownerId);
}
function summary(state) {
  const { config } = state;
  if (!isReady(config)) {
    const missing = [
      config.channelId === null ? "a channel" : null,
      config.roleId === null ? "a role to grant" : null
    ].filter((part) => part !== null);
    return `## \u{1F6E1}\uFE0F Verification
Not set up yet \u2014 still needs ${missing.join(" and ")}.
-# New members press a button, type a short code, and get the role.`;
  }
  const posted = config.messageId === null ? "Not posted yet." : "The panel is posted.";
  return `## \u{1F6E1}\uFE0F Verification
Members verify in <#${config.channelId}> and are given <@&${config.roleId}>.
-# ${posted} **${(0, import_format.formatNumber)(config.verifiedCount)}** verified so far.`;
}
function verifyPanel(state, ownerId) {
  const { config } = state;
  const ready = isReady(config);
  const parts = [(0, import_containers.text)(summary(state))];
  if (state.note !== void 0) parts.push((0, import_containers.text)(`-# ${state.note}`));
  if (state.roleTooHigh === true) {
    parts.push(
      (0, import_containers.text)(
        "\u26A0\uFE0F **That role sits above mine**, so I cannot give it to anyone. Move my role higher in Server Settings \u2192 Roles, or pick a lower one."
      )
    );
  }
  parts.push(
    (0, import_containers.divider)(),
    (0, import_containers.text)(`**The panel says**
>>> ${config.message}`),
    (0, import_containers.divider)(),
    // Captioned, because two stacked menus look identical once something is chosen.
    (0, import_containers.text)("**Panel channel**\n-# Where members find the Verify button."),
    (0, import_components.row)(
      (0, import_components.channelSelect)({
        id: control("channel", ownerId),
        placeholder: "Post the verification panel in\u2026",
        ...config.channelId !== null ? { defaultChannelIds: [config.channelId] } : {}
      })
    ),
    (0, import_containers.divider)({ spacer: true }),
    (0, import_containers.text)("**Verified role**\n-# Given the moment someone passes."),
    (0, import_components.row)(
      (0, import_components.roleSelect)({
        id: control("role", ownerId),
        placeholder: "Give this role once verified\u2026",
        ...config.roleId !== null ? { defaultRoleIds: [config.roleId] } : {}
      })
    ),
    (0, import_components.row)(
      (0, import_components.button)({ id: control("edit", ownerId), label: "Edit the wording" }),
      (0, import_components.button)({
        id: control("post", ownerId),
        label: config.messageId === null ? "Post the panel" : "Update the panel",
        style: import_discord.ButtonStyle.Success,
        disabled: !ready
      }),
      (0, import_components.button)({
        id: control("off", ownerId),
        label: "Turn off",
        style: import_discord.ButtonStyle.Danger,
        disabled: !ready && config.messageId === null
      })
    )
  );
  return (0, import_containers.containerMessage)((0, import_containers.container)({ category: "settings", parts }));
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DEFAULT_VERIFY_MESSAGE,
  isReady,
  normaliseVerify,
  verifyPanel
});
//# sourceMappingURL=verifyPanel.util.js.map