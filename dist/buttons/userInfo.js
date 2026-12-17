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
var userInfo_exports = {};
__export(userInfo_exports, {
  default: () => userInfo_default
});
module.exports = __toCommonJS(userInfo_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_discord2 = require("../lib/discord/index.js");
var import_info = require("../lib/info/index.js");
var userInfo_default = (0, import_button.defineButton)({
  id: "userinfo",
  ownerOnly: true,
  async run(interaction, context) {
    if (!interaction.isButton()) return;
    const [targetId, ownerId = interaction.user.id] = context.args;
    if (targetId === void 0) throw new import_errors.UserFacingError("That button is no longer valid.");
    const target = await context.client.users.fetch(targetId).catch(() => null);
    if (!target) throw new import_errors.UserFacingError("I could not find that user any more.");
    const member = interaction.guild ? await interaction.guild.members.fetch(targetId).catch(() => null) : null;
    const controls = (0, import_discord2.row)(
      (0, import_discord2.button)({
        id: (0, import_button.customId)("userinfo", "avatar", targetId, ownerId),
        label: "Avatar",
        style: import_discord.ButtonStyle.Primary,
        disabled: context.action === "avatar"
      }),
      (0, import_discord2.button)({
        id: (0, import_button.customId)("userinfo", "banner", targetId, ownerId),
        label: "Banner",
        style: import_discord.ButtonStyle.Secondary,
        disabled: context.action === "banner"
      }),
      (0, import_discord2.button)({
        id: (0, import_button.customId)("userinfo", "info", targetId, ownerId),
        label: "User info",
        style: import_discord.ButtonStyle.Secondary,
        disabled: context.action === "info"
      })
    );
    const embeds = context.action === "banner" ? [await (0, import_info.bannerEmbed)(target)] : context.action === "info" ? [(0, import_info.userInfoEmbed)(target, member)] : [(0, import_info.avatarEmbed)(target)];
    await interaction.update({ embeds, components: [controls] });
  }
});
//# sourceMappingURL=userInfo.js.map