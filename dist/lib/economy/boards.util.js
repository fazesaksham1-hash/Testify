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
var boards_util_exports = {};
__export(boards_util_exports, {
  SERVER_TOTALS: () => SERVER_TOTALS,
  boardEntries: () => boardEntries,
  decorateRows: () => decorateRows,
  readBoard: () => readBoard,
  standingOnBoard: () => standingOnBoard
});
module.exports = __toCommonJS(boards_util_exports);
var import_economyRepository = require("../../database/repositories/economyRepository.js");
var import_levelRepository = require("../../database/repositories/levelRepository.js");
var import_shared = require("@testify/shared");
const SERVER_TOTALS = { sort: "total", scope: "server", guildIds: [] };
function moneyEntry(row, sort) {
  return { userId: row.userId, primary: row[sort], secondary: sort === "bank" ? row.wallet : row.bank };
}
async function boardEntries(guildId, board, window, view = SERVER_TOTALS) {
  if (board === "economy" && view.scope === "global") {
    const [rows2, total2] = await Promise.all([
      (0, import_economyRepository.getGlobalLeaderboard)(view.guildIds, window.limit, view.sort, window.skip),
      (0, import_economyRepository.countGlobalAccounts)(view.guildIds)
    ]);
    return { total: total2, entries: rows2.map((row) => moneyEntry(row, view.sort)) };
  }
  if (board === "economy") {
    const [rows2, total2] = await Promise.all([
      (0, import_economyRepository.getLeaderboard)(guildId, window.limit, view.sort, window.skip),
      (0, import_economyRepository.countAccounts)(guildId)
    ]);
    return { total: total2, entries: rows2.map((row) => moneyEntry(row, view.sort)) };
  }
  const [rows, total] = await Promise.all([
    (0, import_levelRepository.getLevelLeaderboard)(guildId, window.limit, window.skip),
    (0, import_levelRepository.countRanked)(guildId)
  ]);
  return { total, entries: rows.map((row) => ({ userId: row.userId, primary: row.level, secondary: row.xp })) };
}
async function rankOnBoard(guildId, board, userId, view = SERVER_TOTALS) {
  if (board === "levels") return (0, import_levelRepository.getRank)(guildId, userId);
  return view.scope === "global" ? (0, import_economyRepository.getGlobalRank)(view.guildIds, userId, view.sort) : (0, import_economyRepository.getEconomyRank)(guildId, userId, view.sort);
}
async function standingOnBoard(guildId, board, userId, view = SERVER_TOTALS) {
  if (board === "levels") {
    const standing2 = await (0, import_levelRepository.getLevelStanding)(guildId, userId);
    return standing2 === null ? null : { rank: standing2.rank, entry: { userId, primary: standing2.level, secondary: standing2.xp } };
  }
  const standing = view.scope === "global" ? await (0, import_economyRepository.getGlobalStanding)(view.guildIds, userId, view.sort) : await (0, import_economyRepository.getEconomyStanding)(guildId, userId, view.sort);
  return standing === null ? null : { rank: standing.rank, entry: moneyEntry(standing, view.sort) };
}
async function decorateRows(guild, entries, firstRank, scope = "server") {
  const missing = entries.map((entry) => entry.userId).filter((id) => !guild.members.cache.has(id));
  if (missing.length > 0) await guild.members.fetch({ user: missing }).catch(() => null);
  const strangers = new Map(
    scope === "global" ? await Promise.all(
      entries.filter((entry) => !guild.members.cache.has(entry.userId)).map(
        async (entry) => [entry.userId, await guild.client.users.fetch(entry.userId).catch(() => null)]
      )
    ) : []
  );
  return entries.map((entry, index) => {
    const member = guild.members.cache.get(entry.userId) ?? null;
    const user = strangers.get(entry.userId) ?? null;
    return {
      userId: entry.userId,
      rank: firstRank + index,
      displayName: member?.displayName ?? user?.displayName ?? (scope === "global" ? "Unknown user" : "Left the server"),
      avatarUrl: member?.displayAvatarURL({ extension: "png", size: 64 }) ?? user?.displayAvatarURL({ extension: "png", size: 64 }) ?? null,
      primary: entry.primary,
      secondary: entry.secondary,
      inGuild: member !== null
    };
  });
}
async function readBoard(guild, board, page, viewerId, view = SERVER_TOTALS) {
  const skip = (page - 1) * import_shared.BOARD_PAGE_SIZE;
  const cut = board === "economy" ? view : SERVER_TOTALS;
  const [{ entries, total }, rank] = await Promise.all([
    boardEntries(guild.id, board, { limit: import_shared.BOARD_PAGE_SIZE, skip }, cut),
    rankOnBoard(guild.id, board, viewerId, cut)
  ]);
  return {
    board,
    sort: cut.sort,
    scope: cut.scope,
    page,
    pages: (0, import_shared.boardPages)(total),
    total,
    rows: await decorateRows(guild, entries, skip + 1, cut.scope),
    you: rank === null ? null : { rank, page: (0, import_shared.pageOfRank)(rank) }
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  SERVER_TOTALS,
  boardEntries,
  decorateRows,
  readBoard,
  standingOnBoard
});
//# sourceMappingURL=boards.util.js.map