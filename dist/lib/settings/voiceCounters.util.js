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
var voiceCounters_util_exports = {};
__export(voiceCounters_util_exports, {
  syncVoiceCounters: () => syncVoiceCounters
});
module.exports = __toCommonJS(voiceCounters_util_exports);
var import_errors = require("../../core/errors.js");
var import_voiceCounterRepository = require("../../database/repositories/voiceCounterRepository.js");
var import_format = require("../format/format.util.js");
async function syncVoiceCounters(client, guild) {
  const settings = await (0, import_voiceCounterRepository.getVoiceCounter)(guild.id);
  if (!settings) return;
  const bots = guild.members.cache.filter((member) => member.user.bot).size;
  const humans = Math.max(0, guild.memberCount - bots);
  await Promise.all([
    rename(client, guild, settings.memberChannelId, `Members: ${(0, import_format.formatNumber)(humans)}`),
    rename(client, guild, settings.botChannelId, `Bots: ${(0, import_format.formatNumber)(bots)}`)
  ]);
}
async function rename(client, guild, channelId, name) {
  if (channelId === null) return;
  const channel = guild.channels.cache.get(channelId);
  if (!channel || channel.name === name) return;
  try {
    await channel.setName(name, "Voice counter update");
  } catch (error) {
    client.logger.debug(
      { err: (0, import_errors.toError)(error), guildId: guild.id, channelId },
      "[MEMBER_COUNT] Could not rename a counter channel, most likely because Discord rate-limits renames."
    );
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  syncVoiceCounters
});
//# sourceMappingURL=voiceCounters.util.js.map