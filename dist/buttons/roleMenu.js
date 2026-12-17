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
var roleMenu_exports = {};
__export(roleMenu_exports, {
  default: () => roleMenu_default
});
module.exports = __toCommonJS(roleMenu_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_checks = require("../core/checks.js");
var import_errors = require("../core/errors.js");
var import_roleMenuRepository = require("../database/repositories/roleMenuRepository.js");
var import_roles = require("../lib/roles/index.js");
var roleMenu_default = (0, import_button.defineButton)({
  id: import_roles.ROLE_MENU_ID,
  async run(interaction, context) {
    const guild = interaction.guild;
    if (guild === null || !interaction.isMessageComponent()) return;
    const refused = await (0, import_checks.checkOpenControl)(
      context.client,
      { userId: interaction.user.id, guildId: guild.id },
      "role-menu"
    );
    if (refused !== null) throw new import_errors.UserFacingError((0, import_checks.refusalText)(refused));
    const [menuId = ""] = context.args;
    const menu = await (0, import_roleMenuRepository.findRoleMenu)(guild.id, menuId);
    if (menu === null) throw new import_errors.UserFacingError("This role menu has been deleted. Ask a manager for a new one.");
    const member = await guild.members.fetch(interaction.user.id).catch(() => null);
    if (member === null) throw new import_errors.UserFacingError("I could not find you in this server.");
    if (context.action === "open" && interaction.isButton()) {
      await interaction.reply({
        ...(0, import_roles.roleMenuPicker)(menu, (0, import_roles.offeredRoles)(guild, menu, member)),
        flags: import_discord.MessageFlags.IsComponentsV2 | import_discord.MessageFlags.Ephemeral
      });
      return;
    }
    if (context.action !== "pick" || !interaction.isStringSelectMenu()) return;
    const outcome = await (0, import_roles.applyRolePicks)(guild, menu, member, interaction.values);
    const names = (ids) => ids.map((id) => guild.roles.cache.get(id)?.name ?? "a deleted role");
    const refreshed = await guild.members.fetch({ user: member.id, force: true }).catch(() => member);
    await interaction.update(
      (0, import_roles.roleMenuPicker)(
        menu,
        (0, import_roles.offeredRoles)(guild, menu, refreshed),
        (0, import_roles.pickNote)({ added: names(outcome.added), removed: names(outcome.removed), refused: names(outcome.refused) })
      )
    );
  }
});
//# sourceMappingURL=roleMenu.js.map