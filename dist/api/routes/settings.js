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
var settings_exports = {};
__export(settings_exports, {
  settings: () => settings
});
module.exports = __toCommonJS(settings_exports);
var import_discord = require("discord.js");
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_errors = require("../errors.js");
var import_reach = require("../middleware/reach.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_instance = require("../../config/instance.js");
var import_brand = require("../../core/brand.js");
var import_antiLinkRepository = require("../../database/repositories/antiLinkRepository.js");
var import_autoRoleRepository = require("../../database/repositories/autoRoleRepository.js");
var import_countingRepository = require("../../database/repositories/countingRepository.js");
var import_prefixRepository = require("../../database/repositories/prefixRepository.js");
var import_voiceCounterRepository = require("../../database/repositories/voiceCounterRepository.js");
var import_roles = require("../../lib/roles/index.js");
var import_settings = require("../../lib/settings/index.js");
var import_shared = require("@testify/shared");
const settings = new import_hono.Hono();
settings.use("*", import_session.requireGuild);
settings.get("/", async (context) => context.json(await (0, import_settings.readServerSettings)((0, import_context.guildIdOf)(context))));
settings.get("/nickname", (context) => {
  const me = (0, import_context.guildOf)(context).members.me;
  const body = {
    nickname: me?.nickname ?? null,
    canChange: me?.permissions.has(import_discord.PermissionFlagsBits.ChangeNickname) ?? false
  };
  return context.json(body);
});
settings.patch("/nickname", (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.ManageNicknames), async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const { nickname } = await (0, import_validate.parseBody)(context, import_shared.nicknamePatch);
  const me = guild.members.me;
  if (me === null) throw (0, import_errors.notInGuild)();
  if (!me.permissions.has(import_discord.PermissionFlagsBits.ChangeNickname)) {
    throw (0, import_errors.badRequest)(`${(0, import_brand.botName)()} needs the Change Nickname permission in this server.`);
  }
  let renamed;
  try {
    renamed = await me.setNickname(nickname);
  } catch (error) {
    throw (0, import_errors.badRequest)(error instanceof Error ? error.message : "Discord refused that nickname.");
  }
  await (0, import_audit.auditChange)(context, {
    action: "settings.nickname",
    summary: nickname === null ? "Cleared the bot's nickname" : `Renamed the bot to ${nickname}`,
    after: { nickname }
  });
  const body = { nickname: renamed.nickname, canChange: true };
  return context.json(body);
});
settings.patch("/prefix", async (context) => {
  const guildId = (0, import_context.guildIdOf)(context);
  const patch = await (0, import_validate.parseBody)(context, import_shared.prefixPatch);
  const before = await (0, import_settings.readServerSettings)(guildId);
  if (patch.prefix !== void 0) await (0, import_prefixRepository.setPrefix)(guildId, patch.prefix);
  if (patch.enabled !== void 0) await (0, import_prefixRepository.setPrefixEnabled)(guildId, patch.enabled);
  return answer(context, guildId, before, "settings.prefix", summarisePrefix(patch));
});
settings.patch("/anti-link", async (context) => {
  const guildId = (0, import_context.guildIdOf)(context);
  const patch = await (0, import_validate.parseBody)(context, import_shared.antiLinkPatch);
  const before = await (0, import_settings.readServerSettings)(guildId);
  if (patch.enabled === false) {
    await (0, import_antiLinkRepository.disableAntiLink)(guildId);
  } else {
    await (0, import_antiLinkRepository.setAntiLink)(guildId, patch.bypassPermission ?? before.antiLink.bypassPermission);
  }
  return answer(context, guildId, before, "settings.anti-link", summariseAntiLink(patch));
});
settings.put("/auto-roles", (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.ManageRoles), async (context) => {
  const guildId = (0, import_context.guildIdOf)(context);
  const body = await (0, import_validate.parseBody)(context, import_shared.autoRolePut);
  (0, import_reach.requireGrantable)(context, body.roleIds, import_roles.offerProblem);
  const before = await (0, import_settings.readServerSettings)(guildId);
  await (0, import_autoRoleRepository.setAutoRoles)(guildId, body.roleIds);
  return answer(
    context,
    guildId,
    before,
    "settings.auto-roles",
    `Now giving ${count(body.roleIds.length, "role")} on join`
  );
});
settings.patch("/counting", async (context) => {
  const guildId = (0, import_context.guildIdOf)(context);
  const patch = await (0, import_validate.parseBody)(context, import_shared.countingPatch);
  const before = await (0, import_settings.readServerSettings)(guildId);
  if (patch.enabled === false) {
    await (0, import_countingRepository.disableCounting)(guildId);
  } else {
    const channelId = patch.channelId ?? before.counting.channelId;
    if (channelId === null) throw (0, import_errors.badRequest)("Choose a channel for counting before turning it on.");
    await (0, import_countingRepository.setCounting)(guildId, channelId, patch.maxCount ?? before.counting.maxCount);
    if (patch.reset === true) await (0, import_countingRepository.resetCount)(guildId);
  }
  return answer(context, guildId, before, "settings.counting", summariseCounting(patch));
});
settings.patch("/voice-stats", async (context) => {
  const guildId = (0, import_context.guildIdOf)(context);
  const patch = await (0, import_validate.parseBody)(context, import_shared.voiceStatsPatch);
  const before = await (0, import_settings.readServerSettings)(guildId);
  await (0, import_voiceCounterRepository.setVoiceCounter)(guildId, {
    ...patch.memberChannelId === void 0 ? {} : { memberChannelId: patch.memberChannelId },
    ...patch.botChannelId === void 0 ? {} : { botChannelId: patch.botChannelId }
  });
  return answer(context, guildId, before, "settings.voice-stats", "Changed the voice stat channels");
});
async function answer(context, guildId, before, action, summary) {
  const after = await (0, import_settings.readServerSettings)(guildId);
  await (0, import_audit.auditSettings)(context, { action, summary, before, after });
  return context.json(after);
}
function count(value, noun) {
  return `${String(value)} ${noun}${value === 1 ? "" : "s"}`;
}
function summarisePrefix(patch) {
  const parts = [];
  if (patch.enabled !== void 0)
    parts.push(patch.enabled ? "Turned prefix commands on" : "Turned prefix commands off");
  if (patch.prefix !== void 0) parts.push(`Changed the prefix to ${patch.prefix}`);
  return parts.length === 0 ? `Changed the prefix settings (default is ${(0, import_instance.instanceConfig)().defaultPrefix})` : parts.join(", ");
}
function summariseAntiLink(patch) {
  if (patch.enabled === false) return "Turned link filtering off";
  if (patch.enabled === true) return "Turned link filtering on";
  return `Only ${patch.bypassPermission ?? import_shared.DEFAULT_BYPASS} may post links`;
}
function summariseCounting(patch) {
  const parts = [];
  if (patch.enabled !== void 0) parts.push(patch.enabled ? "Turned counting on" : "Turned counting off");
  if (patch.channelId !== void 0) parts.push("Moved the counting channel");
  if (patch.maxCount !== void 0) parts.push(`Counting up to ${String(patch.maxCount)}`);
  if (patch.reset === true) parts.push("Reset the count");
  return parts.length === 0 ? "Changed the counting settings" : parts.join(", ");
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  settings
});
//# sourceMappingURL=settings.js.map