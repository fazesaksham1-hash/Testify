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
var control_exports = {};
__export(control_exports, {
  control: () => control
});
module.exports = __toCommonJS(control_exports);
var import_discord = require("discord.js");
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_errors = require("../errors.js");
var import_session = require("../middleware/session.js");
var import_owner = require("./owner.js");
var import_validate = require("../validate.js");
var import_constants = require("../../config/constants.js");
var import_brand = require("../../core/brand.js");
var import_errors2 = require("../../core/errors.js");
var import_logRing = require("../../core/logRing.js");
var import_shutdown = require("../../core/shutdown.js");
var import_logRepository = require("../../database/repositories/logRepository.js");
var import_bot = require("../../lib/bot/index.js");
var import_music = require("../../lib/music/index.js");
var import_shared = require("@testify/shared");
const control = new import_hono.Hono();
control.use("*", import_session.requireOwner);
control.get("/", (context) => context.json((0, import_bot.controlState)(context.get("client"))));
control.post("/gateway", async (context) => {
  const client = context.get("client");
  const { action } = await (0, import_validate.parseBody)(context, import_shared.gatewayAction);
  const state = action === "pause" ? (0, import_bot.pause)(client) : (0, import_bot.resume)(client);
  await (0, import_audit.auditChange)(context, {
    action: `bot.${action}`,
    summary: action === "pause" ? "Paused the bot" : "Resumed the bot",
    after: { gateway: state.gateway }
  });
  return context.json(state);
});
control.post("/shutdown", async (context) => {
  const client = context.get("client");
  await (0, import_validate.parseBody)(context, import_shared.shutdownRequest);
  await (0, import_audit.auditChange)(context, {
    action: "bot.shutdown",
    summary: "Shut the bot down from the dashboard",
    after: { gateway: "stopped" }
  });
  client.logger.warn("[CONTROL] Shutting down at the request of the dashboard. Only the host can start it again.");
  setTimeout(() => void (0, import_shutdown.shutdown)(client, "dashboard"), 100).unref();
  return context.json({ stopping: true });
});
control.patch("/identity", async (context) => {
  const client = context.get("client");
  const patch = await (0, import_validate.parseBody)(context, import_shared.botIdentityPatch);
  if (!client.isReady()) throw (0, import_errors.badRequest)(`${(0, import_brand.botName)()} is still connecting. Try again in a moment.`);
  try {
    if (patch.username !== void 0) await client.user.setUsername(patch.username);
    if (patch.avatar !== void 0) await client.user.setAvatar(patch.avatar);
  } catch (error) {
    throw (0, import_errors.badRequest)(error instanceof Error ? error.message : "Discord refused that change.");
  }
  (0, import_bot.forgetBotIdentity)();
  await (0, import_audit.auditChange)(context, {
    action: "bot.identity",
    summary: patch.username === void 0 ? "Changed the bot's avatar" : `Renamed the bot to ${patch.username}`,
    after: { username: patch.username ?? null, avatar: patch.avatar === void 0 ? null : "changed" }
  });
  const identity = await (0, import_bot.botIdentity)(client);
  if (identity === null) throw (0, import_errors.badRequest)(`${(0, import_brand.botName)()} is still connecting. Try again in a moment.`);
  return context.json(identity);
});
control.delete("/logs/:runId", async (context) => {
  const { runId } = (0, import_validate.parseParams)(context, import_shared.logRunParams);
  if (runId === import_logRing.logRing.run.id) {
    import_logRing.logRing.clear();
    await (0, import_logRepository.clearLogLines)(runId);
  } else if (!await (0, import_logRepository.deleteLogRun)(runId)) {
    throw (0, import_errors.notFound)("log_run_not_found", "There are no logs for that run.");
  }
  await (0, import_audit.auditChange)(context, {
    action: "logs.delete",
    summary: runId === import_logRing.logRing.run.id ? "Cleared the logs of the run going now" : "Deleted the logs of a past run",
    after: { run: runId }
  });
  return context.body(null, 204);
});
control.get("/music", async (context) => context.json(await (0, import_music.readMusicSourceSetting)()));
control.put("/music", async (context) => {
  const { sources } = await (0, import_validate.parseBody)(context, import_shared.musicSourcesPatch);
  const before = await (0, import_music.readMusicSources)();
  const setting = await (0, import_music.applyMusicSources)(sources, context.get("session")?.userId ?? null);
  await (0, import_audit.auditChange)(context, {
    action: "bot.musicSources",
    summary: `Set the music sources to ${(0, import_music.sourcesName)(sources)}`,
    before: { sources: before },
    after: { sources }
  });
  return context.json(setting);
});
control.get("/shardlens", (context) => context.json((0, import_bot.shardlensStatus)(context.get("client"))));
control.post("/shardlens/send", async (context) => {
  const flushed = await (0, import_bot.sendShardlensNow)(context.get("client"));
  if (flushed === null) throw (0, import_errors.notFound)("shardlens_off", "Shardlens is off, so there is nothing to send.");
  await (0, import_audit.auditChange)(context, {
    action: "bot.shardlensSend",
    summary: "Sent the queued analytics to Shardlens",
    after: { sent: flushed.sent, problem: flushed.problem }
  });
  return context.json(flushed);
});
control.get("/guilds/:guildId", async (context) => {
  const client = context.get("client");
  const { guildId } = (0, import_validate.parseParams)(context, import_shared.guildIdParam);
  const guild = client.guilds.cache.get(guildId);
  if (guild === void 0) throw (0, import_errors.notInGuild)();
  const [configured, activity] = await Promise.all([
    (0, import_owner.configuredIn)(guild.id),
    (0, import_bot.orUnavailable)((0, import_bot.oneGuildActivity)(client, guild.id, import_constants.ANALYTICS.defaultWindowDays))
  ]);
  const me = guild.members.me;
  const body = {
    id: guild.id,
    name: guild.name,
    iconUrl: guild.iconURL({ size: 128 }),
    memberCount: guild.memberCount,
    channelCount: guild.channels.cache.size,
    roleCount: guild.roles.cache.size,
    joinedAt: guild.joinedAt.toISOString(),
    createdAt: guild.createdAt.toISOString(),
    ownerId: guild.ownerId,
    nickname: me?.nickname ?? null,
    highestRole: me?.roles.highest.name ?? null,
    missingPermissions: missingIn(guild),
    configured,
    usage: activity.value?.commands ?? null,
    dashboardViews: activity.value?.dashboard ?? null,
    analytics: activity.problem
  };
  return context.json(body);
});
control.post("/guilds/:guildId/leave", async (context) => {
  const client = context.get("client");
  const { guildId } = (0, import_validate.parseParams)(context, import_shared.guildIdParam);
  const { confirm } = await (0, import_validate.parseBody)(context, import_shared.leaveGuildRequest);
  const guild = client.guilds.cache.get(guildId);
  if (guild === void 0) throw (0, import_errors.notInGuild)();
  if (confirm !== guild.name) throw (0, import_errors.badRequest)("That is not the server's name, so nothing was changed.");
  await (0, import_audit.auditChange)(context, {
    action: "bot.leaveGuild",
    summary: `Left ${guild.name}`,
    before: { guildId: guild.id, name: guild.name, memberCount: guild.memberCount }
  });
  try {
    await guild.leave();
  } catch (error) {
    client.logger.error({ err: (0, import_errors2.toError)(error), guildId }, "[CONTROL_ERROR] Could not leave the server");
    throw (0, import_errors.badRequest)("Discord refused to remove the bot from that server. Try again in a moment.");
  }
  return context.json({ left: guild.id });
});
const WATCHED = [
  [import_discord.PermissionFlagsBits.ManageRoles, "Manage Roles"],
  [import_discord.PermissionFlagsBits.ManageMessages, "Manage Messages"],
  [import_discord.PermissionFlagsBits.ViewAuditLog, "View Audit Log"],
  [import_discord.PermissionFlagsBits.ManageChannels, "Manage Channels"],
  [import_discord.PermissionFlagsBits.ChangeNickname, "Change Nickname"]
];
function missingIn(guild) {
  const me = guild.members.me;
  if (me === null) return [];
  return WATCHED.filter(([flag]) => !me.permissions.has(flag)).map(([, name]) => name);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  control
});
//# sourceMappingURL=control.js.map