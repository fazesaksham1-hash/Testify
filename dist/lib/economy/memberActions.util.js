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
var memberActions_util_exports = {};
__export(memberActions_util_exports, {
  changeLevel: () => changeLevel,
  changeMoney: () => changeMoney,
  readMemberDetail: () => readMemberDetail
});
module.exports = __toCommonJS(memberActions_util_exports);
var import_errors = require("../../core/errors.js");
var import_economyRepository = require("../../database/repositories/economyRepository.js");
var import_inviteRepository = require("../../database/repositories/inviteRepository.js");
var import_levelRepository = require("../../database/repositories/levelRepository.js");
var import_moderationRepository = require("../../database/repositories/moderationRepository.js");
var import_problemText = require("../format/problemText.util.js");
var import_inviteActions = require("../invites/inviteActions.util.js");
var import_levelling2 = require("../levelling/levelling.util.js");
var import_levellingActions = require("../levelling/levellingActions.util.js");
var import_moderationActions = require("../moderation/moderationActions.util.js");
var import_warnActions = require("../moderation/warnActions.util.js");
var import_shared = require("@testify/shared");
function timedOutUntil(member, now = Date.now()) {
  const until = member?.communicationDisabledUntilTimestamp ?? null;
  return until !== null && until > now ? new Date(until).toISOString() : null;
}
async function readMemberDetail(options) {
  const { guild, userId, member, moderator, botId } = options;
  const [account, economyRank, level, levelRank, warnings, softban, ladder, joined] = await Promise.all([
    (0, import_economyRepository.findAccount)(guild.id, userId),
    (0, import_economyRepository.getEconomyRank)(guild.id, userId),
    (0, import_levelRepository.getUserLevel)(guild.id, userId),
    (0, import_levelRepository.getRank)(guild.id, userId),
    (0, import_moderationRepository.getWarnings)(guild.id, userId),
    (0, import_moderationRepository.getActiveSoftban)(guild.id, userId),
    (0, import_warnActions.readWarnLadder)(guild.id),
    (0, import_inviteRepository.latestJoinOf)(guild.id, userId)
  ]);
  return {
    userId,
    displayName: member?.displayName ?? warnings?.userTag ?? "Left the server",
    username: member?.user.username ?? warnings?.userTag ?? userId,
    avatarUrl: member?.displayAvatarURL({ extension: "png", size: 128 }) ?? null,
    inGuild: member !== null,
    isBot: member?.user.bot ?? false,
    joinedAt: member?.joinedAt?.toISOString() ?? null,
    nickname: member?.nickname ?? null,
    timedOutUntil: timedOutUntil(member),
    roles: member === null ? [] : [...member.roles.cache.values()].filter((role) => role.id !== guild.id).sort((a, b) => b.position - a.position).map((role) => ({
      id: role.id,
      name: role.name,
      colour: role.hexColor === "#000000" ? null : role.hexColor
    })),
    economy: account === null ? null : {
      wallet: account.wallet,
      bank: account.bank,
      total: account.wallet + account.bank,
      rank: economyRank
    },
    levels: level === null ? null : { level: level.level, xp: level.xp, rank: levelRank },
    warnings: (warnings?.warnings ?? []).map((entry) => (0, import_warnActions.memberWarningOf)(entry, ladder.expireAfterDays)).reverse(),
    softban: softban === null ? null : {
      reason: softban.reason,
      moderatorId: softban.moderatorId,
      expiresAt: softban.expiresAt.toISOString()
    },
    invite: joined === null ? null : (0, import_inviteActions.toInviteJoin)(joined),
    // A member who has left cannot be acted on through Discord, and neither can one the caller sits below.
    moderationProblem: member === null ? "They are no longer in this server." : moderator === null ? (0, import_moderationActions.blockText)("notMember") : (0, import_moderationActions.moderationProblem)(moderator, member, botId)
  };
}
async function changeLevel(guild, member, change, logger) {
  const record = change.level === void 0 ? await (0, import_levelRepository.addXp)(guild.id, member.id, change.xp ?? 0) : await (0, import_levelRepository.setLevel)(guild.id, member.id, change.level);
  const config = (0, import_levelling2.normaliseSettings)(await (0, import_levelRepository.getLevelSettings)(guild.id));
  return { level: record.level, xp: record.xp, rewards: await (0, import_levellingActions.applyLevelRewards)(member, config, record.level, logger) };
}
async function changeMoney(guildId, userId, purse, delta) {
  const add = purse === "wallet" ? import_economyRepository.adjustWallet : import_economyRepository.adjustBank;
  const take = purse === "wallet" ? import_economyRepository.debitWallet : import_economyRepository.debitBank;
  const account = delta >= 0 ? await add(guildId, userId, delta) : await take(guildId, userId, -delta);
  if (account === null) {
    const held = (await (0, import_economyRepository.findAccount)(guildId, userId))?.[purse] ?? 0;
    const short = (0, import_shared.problem)(purse === "wallet" ? "money.walletShort" : "money.bankShort", { held });
    throw new import_errors.UserFacingError((0, import_problemText.problemText)(short));
  }
  return { wallet: account.wallet, bank: account.bank };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  changeLevel,
  changeMoney,
  readMemberDetail
});
//# sourceMappingURL=memberActions.util.js.map