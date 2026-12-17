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
var refreshBotStats_util_exports = {};
__export(refreshBotStats_util_exports, {
  refreshBotStats: () => refreshBotStats
});
module.exports = __toCommonJS(refreshBotStats_util_exports);
var import_discord = require("discord.js");
var import_errors = require("../core/errors.js");
var import_botStatsRepository = require("../database/repositories/botStatsRepository.js");
var import_info = require("../lib/info/index.js");
const GONE = /* @__PURE__ */ new Set([import_discord.RESTJSONErrorCodes.UnknownChannel, import_discord.RESTJSONErrorCodes.UnknownMessage]);
function isGone(error) {
  return error instanceof import_discord.DiscordAPIError && typeof error.code === "number" && GONE.has(error.code);
}
async function refreshBotStats(client) {
  const entries = await (0, import_botStatsRepository.listFixedStats)();
  if (entries.length === 0) return;
  const rendered = (0, import_info.botStatsEmbed)(client);
  for (const entry of entries) {
    if (!client.guilds.cache.has(entry.guildId)) continue;
    try {
      const channel = await client.channels.fetch(entry.channelId);
      if (!channel?.isTextBased()) {
        await (0, import_botStatsRepository.removeFixedStats)(entry.guildId);
        continue;
      }
      const message = await channel.messages.fetch(entry.messageId);
      await message.edit({ embeds: [rendered] });
    } catch (error) {
      if (isGone(error)) {
        await (0, import_botStatsRepository.removeFixedStats)(entry.guildId);
        continue;
      }
      client.logger.debug(
        { err: (0, import_errors.toError)(error), guildId: entry.guildId },
        "[BOT_STATS] Could not refresh a statistics message; it is tried again on the next run."
      );
    }
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  refreshBotStats
});
//# sourceMappingURL=refreshBotStats.util.js.map