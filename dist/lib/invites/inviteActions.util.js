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
var inviteActions_util_exports = {};
__export(inviteActions_util_exports, {
  applyInviteSettings: () => applyInviteSettings,
  readInviteOverview: () => readInviteOverview,
  readInviteSettings: () => readInviteSettings,
  toInviteJoin: () => toInviteJoin
});
module.exports = __toCommonJS(inviteActions_util_exports);
var import_errors = require("../../core/errors.js");
var import_inviteRepository = require("../../database/repositories/inviteRepository.js");
var import_channels = require("../discord/channels.util.js");
var import_inviteTracker = require("./inviteTracker.util.js");
var import_shared = require("@testify/shared");
async function readInviteSettings(guild) {
  const stored = await (0, import_inviteRepository.getInviteSettings)(guild.id);
  const logChannelId = stored?.logChannelId ?? null;
  return {
    enabled: stored?.enabled ?? false,
    logChannelId,
    canRead: (0, import_inviteTracker.canReadInvites)(guild),
    canSend: logChannelId !== null && (0, import_channels.canPostIn)(guild, logChannelId)
  };
}
async function applyInviteSettings(guild, patch, updatedBy) {
  if (patch.enabled === true && !(0, import_inviteTracker.canReadInvites)(guild)) {
    throw new import_errors.UserFacingError("I need the Manage Server permission to see which invite each member used.");
  }
  if (patch.logChannelId !== void 0 && patch.logChannelId !== null && !(0, import_channels.canPostIn)(guild, patch.logChannelId)) {
    throw new import_errors.UserFacingError("I cannot post in that channel. Pick one I can send messages to.");
  }
  await (0, import_inviteRepository.saveInviteSettings)(
    guild.id,
    {
      ...patch.enabled === void 0 ? {} : { enabled: patch.enabled },
      ...patch.logChannelId === void 0 ? {} : { logChannelId: patch.logChannelId }
    },
    updatedBy
  );
  if (patch.enabled === true) await (0, import_inviteTracker.primeInvites)(guild);
  return readInviteSettings(guild);
}
function toInviteJoin(join) {
  return {
    memberId: join.memberId,
    memberName: join.memberName,
    inviterId: join.inviterId,
    inviterName: join.inviterName,
    code: join.code,
    vanity: join.vanity,
    joinedAt: join.joinedAt.toISOString(),
    leftAt: join.leftAt?.toISOString() ?? null
  };
}
async function readInviteOverview(guild) {
  const [settings, top, recent] = await Promise.all([
    readInviteSettings(guild),
    (0, import_inviteRepository.topInviters)(guild.id, import_shared.INVITE_LIMITS.top),
    (0, import_inviteRepository.recentJoins)(guild.id, import_shared.INVITE_LIMITS.recent)
  ]);
  return {
    settings,
    top: top.map((standing) => ({
      userId: standing.inviterId,
      name: standing.inviterName,
      joins: standing.joins,
      left: standing.left
    })),
    recent: recent.map(toInviteJoin)
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  applyInviteSettings,
  readInviteOverview,
  readInviteSettings,
  toInviteJoin
});
//# sourceMappingURL=inviteActions.util.js.map