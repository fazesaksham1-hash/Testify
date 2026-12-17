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
var owner_exports = {};
__export(owner_exports, {
  configuredIn: () => configuredIn,
  owner: () => owner
});
module.exports = __toCommonJS(owner_exports);
var import_hono = require("hono");
var import_session = require("../middleware/session.js");
var import_blacklist = require("./blacklist.js");
var import_commandRunner = require("./commandRunner.js");
var import_commandToggles = require("./commandToggles.js");
var import_ownerNotices = require("./ownerNotices.js");
var import_validate = require("../validate.js");
var import_constants = require("../../config/constants.js");
var import_connection = require("../../database/connection.js");
var import_auditLogRepository = require("../../database/repositories/auditLogRepository.js");
var import_countingRepository = require("../../database/repositories/countingRepository.js");
var import_levelRepository = require("../../database/repositories/levelRepository.js");
var import_welcomeRepository = require("../../database/repositories/welcomeRepository.js");
var import_bot = require("../../lib/bot/index.js");
var import_levelling = require("../../lib/levelling/index.js");
var import_shared = require("@testify/shared");
const owner = new import_hono.Hono();
owner.use("*", import_session.requireOwner);
owner.route("/commands", import_commandToggles.globalCommandToggles);
owner.route("/blacklist", import_blacklist.blacklist);
owner.route("/runner", import_commandRunner.commandRunner);
owner.route("/notices", import_ownerNotices.ownerNotices);
owner.get("/access", (context) => context.body(null, 204));
owner.get("/stats", (context) => {
  const client = context.get("client");
  const body = {
    guilds: client.guilds.cache.size,
    users: client.guilds.cache.reduce((total, guild) => total + guild.memberCount, 0),
    uptimeMs: Date.now() - client.startedAt,
    memoryMb: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
    commands: client.commands.size,
    database: (0, import_connection.databaseConnected)() ? "connected" : "disconnected"
  };
  return context.json(body);
});
owner.get("/guilds", async (context) => {
  const { page, perPage, sort, filter, q = "" } = (0, import_validate.parseQuery)(context, import_shared.ownerGuildQuery);
  const client = context.get("client");
  const { value: counts, problem } = await (0, import_bot.orUnavailable)((0, import_bot.guildActivity)(client, import_constants.ANALYTICS.defaultWindowDays));
  const all = sortGuilds(
    [...client.guilds.cache.values()].filter(
      (guild) => guildMatches(guild, q) && (filter === "all" || counts !== null && (counts.commands.get(guild.id) ?? 0) === 0)
    ),
    sort,
    counts
  );
  const slice = all.slice((page - 1) * perPage, page * perPage);
  const body = {
    items: await Promise.all(slice.map((guild) => toRow(guild, counts))),
    total: all.length,
    page,
    perPage,
    analytics: problem
  };
  return context.json(body);
});
function guildMatches(guild, query) {
  const wanted = query.trim().toLowerCase();
  if (wanted === "") return true;
  return /^\d{17,20}$/.test(wanted) ? guild.id === wanted : guild.name.toLowerCase().includes(wanted);
}
function sortGuilds(guilds, sort, counts) {
  const count = (map, guild) => map?.get(guild.id) ?? 0;
  const order = {
    members: (a, b) => b.memberCount - a.memberCount,
    fewest: (a, b) => a.memberCount - b.memberCount,
    newest: (a, b) => b.joinedTimestamp - a.joinedTimestamp,
    oldest: (a, b) => a.joinedTimestamp - b.joinedTimestamp,
    commands: (a, b) => count(counts?.commands, b) - count(counts?.commands, a),
    // Among equally quiet servers, the one that has had longest to start using the bot comes first.
    quietest: (a, b) => count(counts?.commands, a) - count(counts?.commands, b) || a.joinedTimestamp - b.joinedTimestamp,
    dashboard: (a, b) => count(counts?.dashboard, b) - count(counts?.dashboard, a),
    name: () => 0
  };
  return [...guilds].sort(
    (a, b) => order[sort](a, b) || a.name.localeCompare(b.name, "en", { sensitivity: "base" }) || a.id.localeCompare(b.id)
  );
}
async function configuredIn(guildId) {
  const [levels, audit, welcome, counting] = await Promise.all([
    (0, import_levelRepository.getLevelSettings)(guildId),
    (0, import_auditLogRepository.getAuditLogConfig)(guildId),
    (0, import_welcomeRepository.getWelcome)(guildId),
    (0, import_countingRepository.getCounting)(guildId)
  ]);
  const configured = [];
  if ((0, import_levelling.normaliseSettings)(levels).enabled) configured.push("levelling");
  if (audit !== null && audit.enabledLogs.length > 0) configured.push("audit-logging");
  if (welcome !== null) configured.push("welcome");
  if (counting !== null) configured.push("counting");
  return configured;
}
async function toRow(guild, counts) {
  return {
    id: guild.id,
    name: guild.name,
    iconUrl: guild.iconURL({ size: 64 }),
    memberCount: guild.memberCount,
    joinedAt: guild.joinedAt.toISOString(),
    configured: await configuredIn(guild.id),
    commands: counts === null ? null : counts.commands.get(guild.id) ?? 0,
    dashboardViews: counts === null ? null : counts.dashboard.get(guild.id) ?? 0
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  configuredIn,
  owner
});
//# sourceMappingURL=owner.js.map