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
var softbanExpiry_util_exports = {};
__export(softbanExpiry_util_exports, {
  processExpiredSoftbans: () => processExpiredSoftbans
});
module.exports = __toCommonJS(softbanExpiry_util_exports);
var import_discord = require("discord.js");
var import_constants = require("../config/constants.js");
var import_errors = require("../core/errors.js");
var import_moderationRepository = require("../database/repositories/moderationRepository.js");
var import_moderation = require("../lib/moderation/index.js");
const PER_RUN = 25;
const RETRY_AFTER_MS = 10 * import_constants.MINUTE_MS;
async function processExpiredSoftbans(client) {
  for (let processed = 0; processed < PER_RUN; processed += 1) {
    const softban = await (0, import_moderationRepository.claimExpiredSoftban)();
    if (!softban) return;
    const guild = client.guilds.cache.get(softban.guildId);
    if (!guild) continue;
    try {
      await guild.bans.remove(softban.userId, (0, import_moderation.auditReason)(`Softban expired. Original reason: ${softban.reason}`));
      client.logger.info(
        { guildId: softban.guildId, userId: softban.userId },
        "[SOFTBAN] A softban expired and was lifted."
      );
    } catch (error) {
      if (error instanceof import_discord.DiscordAPIError && error.code === import_discord.RESTJSONErrorCodes.UnknownBan) continue;
      await (0, import_moderationRepository.retrySoftbanAt)(softban, new Date(Date.now() + RETRY_AFTER_MS));
      client.logger.warn(
        { err: (0, import_errors.toError)(error), guildId: softban.guildId, userId: softban.userId },
        "[SOFTBAN_ERROR] Could not lift an expired softban. Check the bot has Ban Members there; it is tried again in ten minutes."
      );
    }
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  processExpiredSoftbans
});
//# sourceMappingURL=softbanExpiry.util.js.map