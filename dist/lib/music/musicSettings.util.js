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
var musicSettings_util_exports = {};
__export(musicSettings_util_exports, {
  MUSIC_LIMITS: () => import_shared.MUSIC_LIMITS,
  applyMusicSettings: () => applyMusicSettings,
  musicRefusal: () => musicRefusal,
  normaliseMusicSettings: () => normaliseMusicSettings,
  readMusicSettings: () => readMusicSettings
});
module.exports = __toCommonJS(musicSettings_util_exports);
var import_musicSettingsRepository = require("../../database/repositories/musicSettingsRepository.js");
var import_shared = require("@testify/shared");
function normaliseMusicSettings(stored) {
  return {
    enabled: stored?.enabled ?? true,
    djRoleIds: stored?.djRoleIds ?? [],
    configured: stored !== null
  };
}
function isDj(settings, roleIds) {
  if (settings.djRoleIds.length === 0) return true;
  return settings.djRoleIds.some((roleId) => roleIds.includes(roleId));
}
function musicRefusal(settings, member) {
  if (!settings.enabled) {
    return "The music system is switched off in this server. Anybody with Manage Server can turn it back on with `/music system`.";
  }
  if (member.manager || isDj(settings, member.roleIds)) return null;
  return "You need a DJ role to use the music commands here. Ask somebody with Manage Server which role that is.";
}
async function readMusicSettings(guildId) {
  return normaliseMusicSettings(await (0, import_musicSettingsRepository.getMusicSettings)(guildId));
}
async function applyMusicSettings(guildId, patch, actorId) {
  const current = await readMusicSettings(guildId);
  const next = {
    enabled: patch.enabled ?? current.enabled,
    djRoleIds: (patch.djRoleIds ?? current.djRoleIds).slice(0, import_shared.MUSIC_LIMITS.maxDjRoles),
    configured: true
  };
  await (0, import_musicSettingsRepository.saveMusicSettings)(guildId, { enabled: next.enabled, djRoleIds: next.djRoleIds }, actorId);
  return next;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  MUSIC_LIMITS,
  applyMusicSettings,
  musicRefusal,
  normaliseMusicSettings,
  readMusicSettings
});
//# sourceMappingURL=musicSettings.util.js.map