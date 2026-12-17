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
var autoRole_exports = {};
__export(autoRole_exports, {
  currentRoles: () => currentRoles,
  default: () => autoRole_default,
  unusableRoles: () => unusableRoles
});
module.exports = __toCommonJS(autoRole_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_autoRoleRepository = require("../database/repositories/autoRoleRepository.js");
var import_roles = require("../lib/roles/index.js");
var import_settings = require("../lib/settings/index.js");
function unusableRoles(guild, roleIds) {
  const ceiling = guild.members.me?.roles.highest.position ?? Number.POSITIVE_INFINITY;
  return roleIds.filter((roleId) => {
    const role = guild.roles.cache.get(roleId);
    return role === void 0 || role.managed || role.position >= ceiling;
  });
}
var autoRole_default = (0, import_settings.recordsSettings)(
  ["settings.auto-roles"],
  (0, import_button.defineButton)({
    id: import_settings.AUTOROLE_PANEL_ID,
    ownerOnly: true,
    async run(interaction, context) {
      if (interaction.guild === null) return;
      if (!interaction.isMessageComponent()) return;
      if (interaction.memberPermissions?.has(import_discord.PermissionFlagsBits.ManageRoles) !== true) {
        throw new import_errors.UserFacingError("You need the Manage Roles permission to change the auto-roles.");
      }
      const guild = interaction.guild;
      const ownerId = interaction.user.id;
      const show = async (roleIds, note) => {
        await interaction.update(
          (0, import_settings.autoRolePanel)(
            { roleIds, unusable: unusableRoles(guild, roleIds), ...note !== void 0 ? { note } : {} },
            ownerId
          )
        );
      };
      switch (context.action) {
        case "roles": {
          if (!interaction.isRoleSelectMenu()) return;
          const member = await guild.members.fetch(ownerId).catch(() => null);
          if (member === null) throw new import_errors.UserFacingError("I could not find you in this server.");
          const { kept, refused } = (0, import_roles.splitOffer)(
            interaction.values.slice(0, import_settings.MAX_AUTO_ROLES),
            (roleId) => (0, import_roles.chooserProblem)(member, roleId, guild, import_roles.offerProblem)
          );
          await (0, import_autoRoleRepository.setAutoRoles)(guild.id, kept);
          await show(kept, refused.length > 0 ? refused.join("\n") : void 0);
          return;
        }
        case "clear": {
          await (0, import_autoRoleRepository.setAutoRoles)(guild.id, []);
          await show([], "New members are given nothing.");
          return;
        }
        default:
          return;
      }
    }
  })
);
async function currentRoles(guildId) {
  return (await (0, import_autoRoleRepository.getAutoRoles)(guildId))?.roleIds ?? [];
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  currentRoles,
  unusableRoles
});
//# sourceMappingURL=autoRole.js.map