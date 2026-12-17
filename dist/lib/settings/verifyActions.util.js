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
var verifyActions_util_exports = {};
__export(verifyActions_util_exports, {
  publishVerifyPanel: () => publishVerifyPanel,
  roleTooHigh: () => roleTooHigh
});
module.exports = __toCommonJS(verifyActions_util_exports);
var import_discord = require("discord.js");
var import_theme = require("../../config/theme.js");
var import_button = require("../../core/button.js");
var import_errors = require("../../core/errors.js");
var import_channels = require("../discord/channels.util.js");
var import_components = require("../discord/components.util.js");
var import_embeds = require("../discord/embeds.util.js");
function roleTooHigh(guild, roleId) {
  if (roleId === null) return false;
  const role = guild.roles.cache.get(roleId);
  const me = guild.members.me;
  if (role === void 0 || me === null) return false;
  return role.managed || role.position >= me.roles.highest.position;
}
async function publishVerifyPanel(guild, config, language = "en") {
  if (config.channelId === null) throw new import_errors.UserFacingError("Pick a channel first.");
  const channel = await guild.channels.fetch(config.channelId).catch(() => null);
  if (channel?.isSendable() !== true || !channel.isTextBased()) {
    throw new import_errors.UserFacingError("I cannot post in that channel any more. Pick another one.");
  }
  (0, import_channels.requirePostable)(channel, language, [import_discord.PermissionFlagsBits.EmbedLinks]);
  const icon = guild.iconURL();
  const payload = {
    embeds: [
      (0, import_embeds.embed)({
        category: "settings",
        title: `${import_theme.theme.emoji.verify} Verification`,
        description: config.message,
        ...icon === null ? {} : { thumbnail: icon }
      })
    ],
    components: [
      (0, import_components.row)(
        (0, import_components.button)({
          id: (0, import_button.customId)("verify", "start"),
          label: "Verify",
          emoji: import_theme.theme.emoji.verify,
          style: import_discord.ButtonStyle.Success
        })
      )
    ]
  };
  if (config.messageId !== null) {
    const existing = await channel.messages.fetch(config.messageId).catch(() => null);
    if (existing !== null) {
      await existing.edit(payload);
      return existing.id;
    }
  }
  return (await channel.send(payload)).id;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  publishVerifyPanel,
  roleTooHigh
});
//# sourceMappingURL=verifyActions.util.js.map