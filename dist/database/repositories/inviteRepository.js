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
var inviteRepository_exports = {};
__export(inviteRepository_exports, {
  clearInviteCache: () => clearInviteCache,
  getInviteSettings: () => getInviteSettings,
  inviteGuildIds: () => inviteGuildIds,
  latestJoinOf: () => latestJoinOf,
  markLeft: () => markLeft,
  purgeInvites: () => purgeInvites,
  recentJoins: () => recentJoins,
  recordJoin: () => recordJoin,
  saveInviteSettings: () => saveInviteSettings,
  standingOf: () => standingOf,
  topInviters: () => topInviters
});
module.exports = __toCommonJS(inviteRepository_exports);
var import_constants = require("../../config/constants.js");
var import_invite = require("../models/invite.schema.js");
var import_readCache = require("../readCache.util.js");
var import_shared = require("@testify/shared");
const cache = new import_readCache.ReadCache();
const JOIN_FIELDS = "guildId memberId memberName inviterId inviterName code vanity joinedAt leftAt";
async function getInviteSettings(guildId) {
  return cache.read(
    guildId,
    () => import_invite.InviteSettingsConfig.findOne({ guildId }).select("enabled logChannelId").lean().exec()
  );
}
async function saveInviteSettings(guildId, changes, updatedBy) {
  try {
    await import_invite.InviteSettingsConfig.updateOne(
      { guildId },
      { $set: { ...changes, updatedBy } },
      { upsert: true, setDefaultsOnInsert: true }
    ).exec();
  } finally {
    cache.forget(guildId);
  }
}
async function inviteGuildIds() {
  const rows = await import_invite.InviteSettingsConfig.find({ enabled: true }).select("guildId").lean().exec();
  return rows.map((row) => row.guildId);
}
async function recordJoin(join) {
  await import_invite.InviteJoin.create({
    ...join,
    leftAt: null,
    expiresAt: new Date(join.joinedAt.getTime() + import_shared.INVITE_LIMITS.keepDays * import_constants.DAY_MS)
  });
}
async function markLeft(guildId, memberId, at = /* @__PURE__ */ new Date()) {
  await import_invite.InviteJoin.findOneAndUpdate(
    { guildId, memberId, leftAt: null },
    { $set: { leftAt: at } },
    { sort: { joinedAt: -1 } }
  ).exec();
}
async function latestJoinOf(guildId, memberId) {
  return import_invite.InviteJoin.findOne({ guildId, memberId }).sort({ joinedAt: -1 }).select(JOIN_FIELDS).lean().exec();
}
async function recentJoins(guildId, limit) {
  return import_invite.InviteJoin.find({ guildId }).sort({ joinedAt: -1 }).limit(limit).select(JOIN_FIELDS).lean().exec();
}
async function topInviters(guildId, limit) {
  return import_invite.InviteJoin.aggregate([
    // Everybody who deleted their data shares one id, and would otherwise be ranked as one person.
    { $match: { guildId, inviterId: { $nin: [null, import_shared.DELETED_USER_ID] } } },
    { $sort: { joinedAt: -1 } },
    {
      $group: {
        _id: "$inviterId",
        inviterName: { $first: "$inviterName" },
        joins: { $sum: 1 },
        left: { $sum: { $cond: [{ $eq: ["$leftAt", null] }, 0, 1] } }
      }
    },
    { $addFields: { stayed: { $subtract: ["$joins", "$left"] } } },
    { $sort: { stayed: -1, joins: -1, _id: 1 } },
    { $limit: limit },
    { $project: { _id: 0, inviterId: "$_id", inviterName: 1, joins: 1, left: 1 } }
  ]).exec();
}
async function standingOf(guildId, inviterId) {
  const [joins, left] = await Promise.all([
    import_invite.InviteJoin.countDocuments({ guildId, inviterId }).exec(),
    import_invite.InviteJoin.countDocuments({ guildId, inviterId, leftAt: { $ne: null } }).exec()
  ]);
  return { joins, left };
}
async function purgeInvites(guildId) {
  await Promise.all([import_invite.InviteJoin.deleteMany({ guildId }).exec(), import_invite.InviteSettingsConfig.deleteMany({ guildId }).exec()]);
  cache.forget(guildId);
}
function clearInviteCache() {
  cache.clear();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  clearInviteCache,
  getInviteSettings,
  inviteGuildIds,
  latestJoinOf,
  markLeft,
  purgeInvites,
  recentJoins,
  recordJoin,
  saveInviteSettings,
  standingOf,
  topInviters
});
//# sourceMappingURL=inviteRepository.js.map