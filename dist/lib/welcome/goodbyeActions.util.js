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
var goodbyeActions_util_exports = {};
__export(goodbyeActions_util_exports, {
  applyGoodbye: () => applyGoodbye,
  farewellFor: () => farewellFor,
  readGoodbye: () => readGoodbye,
  sendGoodbye: () => sendGoodbye
});
module.exports = __toCommonJS(goodbyeActions_util_exports);
var import_errors = require("../../core/errors.js");
var import_goodbyeRepository = require("../../database/repositories/goodbyeRepository.js");
var import_channels = require("../discord/channels.util.js");
var import_embeds = require("../discord/embeds.util.js");
var import_shared = require("@testify/shared");
async function readGoodbye(guild) {
  const stored = await (0, import_goodbyeRepository.getGoodbyeSettings)(guild.id);
  const channelId = stored?.channelId ?? null;
  return {
    enabled: stored?.enabled ?? false,
    channelId,
    message: stored?.message ?? import_shared.DEFAULT_GOODBYE_MESSAGE,
    style: stored?.style ?? "text",
    canSend: channelId !== null && (0, import_channels.canPostIn)(guild, channelId)
  };
}
async function applyGoodbye(guild, patch, updatedBy) {
  const current = await readGoodbye(guild);
  const channelId = patch.channelId === void 0 ? current.channelId : patch.channelId;
  if (patch.enabled === true && channelId === null) {
    throw new import_errors.UserFacingError("Pick a channel for the goodbye before turning it on.");
  }
  if (patch.channelId !== void 0 && patch.channelId !== null && !(0, import_channels.canPostIn)(guild, patch.channelId)) {
    throw new import_errors.UserFacingError("I cannot post in that channel. Pick one I can send messages to.");
  }
  await (0, import_goodbyeRepository.saveGoodbyeSettings)(
    guild.id,
    {
      enabled: channelId === null ? false : patch.enabled ?? current.enabled,
      channelId,
      message: patch.message ?? current.message,
      style: patch.style ?? current.style
    },
    updatedBy
  );
  return readGoodbye(guild);
}
function farewellFor(member, settings) {
  const message = (0, import_shared.fillTemplate)(settings.message, {
    mention: `<@${member.id}>`,
    username: member.user.username,
    serverName: member.guild.name,
    memberCount: member.guild.memberCount
  });
  const allowedMentions = { parse: [] };
  if (settings.style === "text") return { content: message, allowedMentions };
  return {
    embeds: [
      (0, import_embeds.embed)({
        category: "community",
        title: `Goodbye from ${member.guild.name}`,
        description: message,
        thumbnail: member.user.displayAvatarURL({ size: 256 })
      })
    ],
    allowedMentions
  };
}
async function sendGoodbye(client, member) {
  const settings = await (0, import_goodbyeRepository.getGoodbyeSettings)(member.guild.id);
  if (settings?.enabled !== true || settings.channelId === null) return;
  const channel = await client.channels.fetch(settings.channelId).catch(() => null);
  if (channel?.isTextBased() !== true || !channel.isSendable()) return;
  await channel.send(farewellFor(member, settings)).catch((error) => {
    client.logger.warn(
      { err: (0, import_errors.toError)(error), guildId: member.guild.id },
      "[GOODBYE] Could not post the goodbye. Check the bot can still send messages in that channel."
    );
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  applyGoodbye,
  farewellFor,
  readGoodbye,
  sendGoodbye
});
//# sourceMappingURL=goodbyeActions.util.js.map