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
var roleMenuPanel_util_exports = {};
__export(roleMenuPanel_util_exports, {
  pickNote: () => pickNote,
  roleMenuEditor: () => roleMenuEditor,
  roleMenuHub: () => roleMenuHub,
  roleMenuPicker: () => roleMenuPicker,
  roleMenuPost: () => roleMenuPost
});
module.exports = __toCommonJS(roleMenuPanel_util_exports);
var import_discord = require("discord.js");
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
var import_containers = require("../discord/containers.util.js");
var import_roles = require("./roles.constants.js");
var import_settingsScreen = require("../settings/settingsScreen.util.js");
var import_shared = require("@testify/shared");
function holdLine(menu) {
  return menu.mode === "one" ? "You can hold one of these at a time." : "Pick as many as you like.";
}
function roleMenuPost(menu) {
  const parts = [(0, import_containers.text)(`## ${menu.title}`)];
  if (menu.description !== "") parts.push((0, import_containers.text)(menu.description));
  parts.push(
    (0, import_containers.divider)(),
    (0, import_containers.text)(menu.roleIds.map((roleId) => `<@&${roleId}>`).join("\n")),
    (0, import_components.row)(
      (0, import_components.button)({
        id: (0, import_button.customId)(import_roles.ROLE_MENU_ID, "open", menu.id),
        label: "Choose your roles",
        emoji: "\u{1F3AD}",
        style: import_discord.ButtonStyle.Primary
      })
    ),
    (0, import_containers.text)(`-# ${holdLine(menu)} Choosing again changes what you have.`)
  );
  return (0, import_containers.withoutPings)((0, import_containers.containerMessage)((0, import_containers.container)({ category: "settings", parts })));
}
function roleMenuPicker(menu, roles, note) {
  const offered = roles.filter((role) => role.available);
  const missing = roles.filter((role) => !role.available);
  const parts = [(0, import_containers.text)(`## ${menu.title}
${holdLine(menu)} What is ticked is what you have.`)];
  if (note !== void 0) parts.push((0, import_containers.text)(`-# ${note}`));
  if (offered.length === 0) {
    parts.push((0, import_containers.text)("None of these roles can be handed out right now. Ask a manager to check the menu."));
  } else {
    const firstHeld = offered.find((role) => role.held)?.id;
    const ticked = (role) => menu.mode === "one" ? role.id === firstHeld : role.held;
    parts.push(
      (0, import_components.row)(
        (0, import_components.select)({
          id: (0, import_button.customId)(import_roles.ROLE_MENU_ID, "pick", menu.id),
          placeholder: "Your roles\u2026",
          minValues: 0,
          maxValues: menu.mode === "one" ? 1 : offered.length,
          options: offered.map((role) => (0, import_components.option)({ label: role.name, value: role.id, selected: ticked(role) }))
        })
      )
    );
  }
  if (missing.length > 0) {
    parts.push((0, import_containers.text)(`-# Not on offer right now: ${missing.map((role) => role.name).join(", ")}.`));
  }
  return (0, import_containers.containerMessage)((0, import_containers.container)({ category: "settings", parts }));
}
function pickNote(names) {
  const lines = [];
  if (names.added.length > 0) lines.push(`Added ${names.added.join(", ")}.`);
  if (names.removed.length > 0) lines.push(`Removed ${names.removed.join(", ")}.`);
  if (names.refused.length > 0) lines.push(`Could not change ${names.refused.join(", ")}.`);
  return lines.length === 0 ? "Nothing changed." : lines.join(" ");
}
function roleMenuHub(menus, ownerId, note) {
  const full = menus.length >= import_shared.ROLE_MENU_LIMITS.maxPerGuild;
  const parts = [
    (0, import_containers.text)(
      `## \u{1F3AD} Role menus
${menus.length === 0 ? "None yet. Make one, then post it where members will see it." : `${String(menus.length)} of ${String(import_shared.ROLE_MENU_LIMITS.maxPerGuild)} menus.`}`
    )
  ];
  if (note !== void 0) parts.push((0, import_containers.text)(`-# ${note}`));
  for (const menu of menus) {
    const roles = `${String(menu.roleIds.length)} ${menu.roleIds.length === 1 ? "role" : "roles"}`;
    const where = menu.messageId === null ? "not posted yet" : "posted";
    parts.push(
      (0, import_containers.sectionWithButton)(
        `**${menu.title}**
<#${menu.channelId}> \xB7 ${roles} \xB7 ${where}`,
        (0, import_components.button)({ id: (0, import_button.customId)(import_roles.ROLE_MENU_ADMIN_ID, "edit", menu.id, ownerId), label: "Edit" })
      )
    );
  }
  parts.push(
    (0, import_components.row)(
      (0, import_components.button)({
        id: (0, import_button.customId)(import_roles.ROLE_MENU_ADMIN_ID, "new", ownerId),
        label: "New menu",
        emoji: "\u2795",
        style: import_discord.ButtonStyle.Success,
        disabled: full
      })
    ),
    (0, import_containers.text)(
      full ? "-# That is as many menus as a server can have. Delete one to make another." : "-# Members choose from a menu themselves. Roles that moderate or administer can never be offered."
    )
  );
  return (0, import_containers.withoutPings)((0, import_containers.containerMessage)((0, import_containers.container)({ category: "settings", parts })));
}
function roleMenuEditor(state, ownerId) {
  const { menu } = state;
  const args = [menu.id];
  const posted = menu.messageId !== null;
  const rows = [
    {
      label: "Wording",
      value: menu.description === "" ? "_No description._" : menu.description.slice(0, 300),
      action: { action: "text", label: "Edit wording", args }
    },
    {
      label: "Members may hold",
      value: menu.mode === "one" ? "One role from this menu" : "Any number of these roles",
      action: { action: "mode", label: menu.mode === "one" ? "Allow many" : "Allow only one", args }
    }
  ];
  if ((state.refused ?? []).length > 0) {
    rows.push({ label: "\u26A0\uFE0F Not added", value: (state.refused ?? []).join("\n") });
  }
  const actions = state.confirmingDelete ? [
    { action: "delete-yes", label: "Delete it", style: import_discord.ButtonStyle.Danger, args },
    { action: "delete-no", label: "Keep it", args }
  ] : [
    {
      action: "post",
      label: posted ? "Update post" : "Post",
      style: import_discord.ButtonStyle.Success,
      disabled: menu.roleIds.length === 0,
      args
    },
    { action: "delete", label: "Delete", style: import_discord.ButtonStyle.Danger, args },
    { action: "hub", label: "All menus" }
  ];
  let status = posted ? `Posted in <#${menu.channelId}>. Every change here updates it.` : `Not posted yet. It goes to <#${menu.channelId}> when you press Post.`;
  if (state.confirmingDelete) status = "Delete this menu? Its post comes down too, and nobody loses a role they hold.";
  return (0, import_containers.withoutPings)(
    (0, import_settingsScreen.settingsScreen)({
      id: import_roles.ROLE_MENU_ADMIN_ID,
      ownerId,
      category: "settings",
      title: `\u{1F3AD} ${menu.title}`,
      status,
      ...state.note !== void 0 ? { note: state.note } : {},
      rows,
      pickers: [
        {
          label: "Roles on offer",
          hint: "What is ticked is on the menu. A role above yours or mine, or one that moderates, is refused.",
          control: (0, import_components.row)(
            (0, import_components.roleSelect)({
              id: (0, import_button.customId)(import_roles.ROLE_MENU_ADMIN_ID, "roles", menu.id, ownerId),
              placeholder: "Roles members may pick\u2026",
              minValues: 0,
              maxValues: import_shared.ROLE_MENU_LIMITS.maxRoles,
              defaultRoleIds: menu.roleIds
            })
          )
        },
        {
          label: "Posted in",
          control: (0, import_components.row)(
            (0, import_components.channelSelect)({
              id: (0, import_button.customId)(import_roles.ROLE_MENU_ADMIN_ID, "channel", menu.id, ownerId),
              placeholder: "Channel for the menu\u2026",
              defaultChannelIds: [menu.channelId]
            })
          )
        }
      ],
      actions
    })
  );
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  pickNote,
  roleMenuEditor,
  roleMenuHub,
  roleMenuPicker,
  roleMenuPost
});
//# sourceMappingURL=roleMenuPanel.util.js.map