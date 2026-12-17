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
var banList_util_exports = {};
__export(banList_util_exports, {
  banMatches: () => banMatches,
  readBans: () => readBans
});
module.exports = __toCommonJS(banList_util_exports);
var import_discord = require("discord.js");
var import_moderationRepository = require("../../database/repositories/moderationRepository.js");
var import_shared = require("@testify/shared");
function banMatches(entry, query) {
  const typed = query.trim().toLowerCase();
  if (typed === "") return true;
  const id = (0, import_shared.idFromQuery)(typed);
  if (id !== null) return entry.userId === id;
  return entry.username.toLowerCase().includes(typed) || (entry.reason ?? "").toLowerCase().includes(typed);
}
async function readBans(guild, options) {
  const empty = { items: [], total: 0, page: 1, perPage: import_shared.BAN_LIMITS.perPage, truncated: false };
  if (guild.members.me?.permissions.has(import_discord.PermissionFlagsBits.BanMembers) !== true) return { readable: false, ...empty };
  const [bans, softbans] = await Promise.all([
    guild.bans.fetch({ limit: import_shared.BAN_LIMITS.maxRead, cache: false }),
    (0, import_moderationRepository.listActiveSoftbans)(guild.id)
  ]);
  const endsAt = new Map(softbans.map((softban) => [softban.userId, softban.expiresAt.toISOString()]));
  const all = [...bans.values()].map((ban) => ({
    userId: ban.user.id,
    username: ban.user.username,
    avatarUrl: ban.user.displayAvatarURL({ size: 64 }),
    reason: ban.reason ?? null,
    softbanEndsAt: endsAt.get(ban.user.id) ?? null
  })).sort((a, b) => a.username.localeCompare(b.username));
  const matching = all.filter((entry) => banMatches(entry, options.query));
  const pages = Math.max(1, Math.ceil(matching.length / import_shared.BAN_LIMITS.perPage));
  const page = Math.min(options.page, pages);
  return {
    readable: true,
    items: matching.slice((page - 1) * import_shared.BAN_LIMITS.perPage, page * import_shared.BAN_LIMITS.perPage),
    total: matching.length,
    page,
    perPage: import_shared.BAN_LIMITS.perPage,
    truncated: bans.size >= import_shared.BAN_LIMITS.maxRead
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  banMatches,
  readBans
});
//# sourceMappingURL=banList.util.js.map