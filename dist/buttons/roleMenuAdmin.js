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
var roleMenuAdmin_exports = {};
__export(roleMenuAdmin_exports, {
  default: () => roleMenuAdmin_default
});
module.exports = __toCommonJS(roleMenuAdmin_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_roleMenuRepository = require("../database/repositories/roleMenuRepository.js");
var import_discord2 = require("../lib/discord/index.js");
var import_roles = require("../lib/roles/index.js");
var import_shared = require("@testify/shared");
function wordingFrom(interaction) {
  if (!interaction.isModalSubmit()) throw new import_errors.UserFacingError("Open the form again and fill it in.");
  const title = import_shared.roleMenuBody.shape.title.safeParse(interaction.fields.getTextInputValue("title"));
  const description = import_shared.roleMenuBody.shape.description.safeParse(interaction.fields.getTextInputValue("description"));
  if (!title.success) throw new import_errors.UserFacingError("A menu needs a title of up to 80 characters, without HTML.");
  if (!description.success) throw new import_errors.UserFacingError("Keep the description under 1,000 characters, without HTML.");
  return { title: title.data, description: description.data };
}
function wordingForm(action, args, menu) {
  return (0, import_discord2.modalForm)({
    id: import_roles.ROLE_MENU_ADMIN_ID,
    action,
    args,
    title: menu === void 0 ? "New role menu" : "Role menu wording",
    fields: [
      {
        id: "title",
        label: "Title",
        maxLength: import_shared.ROLE_MENU_LIMITS.maxTitle,
        placeholder: "Pick your roles",
        value: menu?.title ?? ""
      },
      {
        id: "description",
        label: "Description",
        paragraph: true,
        required: false,
        maxLength: import_shared.ROLE_MENU_LIMITS.maxDescription,
        placeholder: "What these roles are for, shown above the list.",
        value: menu?.description ?? ""
      }
    ]
  });
}
async function menuOf(guild, menuId) {
  const menu = await (0, import_roleMenuRepository.findRoleMenu)(guild.id, menuId);
  if (menu === null) throw new import_errors.UserFacingError("That role menu has been deleted.");
  return menu;
}
var roleMenuAdmin_default = (0, import_button.defineButton)({
  id: import_roles.ROLE_MENU_ADMIN_ID,
  ownerOnly: true,
  async run(interaction, context) {
    const guild = interaction.guild;
    if (guild === null) return;
    if (interaction.memberPermissions?.has(import_discord.PermissionFlagsBits.ManageRoles) !== true) {
      throw new import_errors.UserFacingError("You need the Manage Roles permission to change role menus.");
    }
    const ownerId = interaction.user.id;
    const [menuId = ""] = context.args;
    const editor = (menu, extra = {}) => (0, import_roles.roleMenuEditor)({ menu, ...extra }, ownerId);
    const withNote = (note) => note === null ? {} : { note };
    switch (context.action) {
      case "hub": {
        await (0, import_discord2.redrawPanel)(interaction, (0, import_roles.roleMenuHub)(await (0, import_roleMenuRepository.listRoleMenus)(guild.id), ownerId));
        return;
      }
      case "new": {
        if (!interaction.isButton()) return;
        if (await (0, import_roleMenuRepository.countRoleMenus)(guild.id) >= import_shared.ROLE_MENU_LIMITS.maxPerGuild) {
          throw new import_errors.UserFacingError("That is as many menus as a server can have. Delete one to make another.");
        }
        await interaction.showModal(wordingForm("new-save", [ownerId]));
        return;
      }
      case "new-save": {
        const wording = wordingFrom(interaction);
        if (await (0, import_roleMenuRepository.countRoleMenus)(guild.id) >= import_shared.ROLE_MENU_LIMITS.maxPerGuild) {
          throw new import_errors.UserFacingError("That is as many menus as a server can have. Delete one to make another.");
        }
        const channelId = interaction.channelId ?? guild.systemChannelId;
        if (channelId === null) throw new import_errors.UserFacingError("Open `/role-menu` from a text channel.");
        const menu = await (0, import_roleMenuRepository.createRoleMenu)(guild.id, { ...wording, channelId, roleIds: [], mode: "many" }, ownerId);
        await (0, import_discord2.redrawPanel)(interaction, editor(menu, { note: "Made. Pick the roles to offer, then post it." }));
        return;
      }
      case "edit":
      case "delete-no": {
        await (0, import_discord2.redrawPanel)(interaction, editor(await menuOf(guild, menuId)));
        return;
      }
      case "text": {
        if (!interaction.isButton()) return;
        await interaction.showModal(wordingForm("text-save", [menuId, ownerId], await menuOf(guild, menuId)));
        return;
      }
      case "text-save": {
        const wording = wordingFrom(interaction);
        const result = await (0, import_roles.changeRoleMenu)(guild, await menuOf(guild, menuId), wording, ownerId);
        await (0, import_discord2.redrawPanel)(interaction, editor(result.menu, withNote(result.note ?? "Wording saved.")));
        return;
      }
      case "mode": {
        const menu = await menuOf(guild, menuId);
        const mode = menu.mode === "one" ? "many" : "one";
        const result = await (0, import_roles.changeRoleMenu)(guild, menu, { mode }, ownerId);
        await (0, import_discord2.redrawPanel)(interaction, editor(result.menu, withNote(result.note)));
        return;
      }
      case "roles": {
        if (!interaction.isRoleSelectMenu()) return;
        const member = await guild.members.fetch(ownerId).catch(() => null);
        if (member === null) throw new import_errors.UserFacingError("I could not find you in this server.");
        const { kept, refused } = (0, import_roles.splitOffer)(interaction.values, (roleId) => (0, import_roles.offerProblem)(member, roleId, guild));
        const result = await (0, import_roles.changeRoleMenu)(guild, await menuOf(guild, menuId), { roleIds: kept }, ownerId);
        await (0, import_discord2.redrawPanel)(interaction, editor(result.menu, { ...withNote(result.note), refused }));
        return;
      }
      case "channel": {
        const channelId = await (0, import_discord2.pickedChannelId)(interaction, guild);
        if (channelId === null) return;
        const result = await (0, import_roles.changeRoleMenu)(guild, await menuOf(guild, menuId), { channelId }, ownerId);
        await (0, import_discord2.redrawPanel)(interaction, editor(result.menu, withNote(result.note)));
        return;
      }
      case "post": {
        const menu = await menuOf(guild, menuId);
        const messageId = await (0, import_roles.publishRoleMenu)(guild, menu);
        await (0, import_discord2.redrawPanel)(interaction, editor({ ...menu, messageId }, { note: `Posted in <#${menu.channelId}>.` }));
        return;
      }
      case "delete": {
        await (0, import_discord2.redrawPanel)(
          interaction,
          (0, import_roles.roleMenuEditor)({ menu: await menuOf(guild, menuId), confirmingDelete: true }, ownerId)
        );
        return;
      }
      case "delete-yes": {
        const menu = await menuOf(guild, menuId);
        await (0, import_roles.takeDownRoleMenu)(guild, menu);
        await (0, import_roleMenuRepository.deleteRoleMenu)(guild.id, menu.id);
        await (0, import_discord2.redrawPanel)(interaction, (0, import_roles.roleMenuHub)(await (0, import_roleMenuRepository.listRoleMenus)(guild.id), ownerId, `Deleted ${menu.title}.`));
        return;
      }
      default:
        return;
    }
  }
});
//# sourceMappingURL=roleMenuAdmin.js.map