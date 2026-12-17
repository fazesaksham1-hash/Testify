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
var analytics_exports = {};
__export(analytics_exports, {
  analytics: () => analytics
});
module.exports = __toCommonJS(analytics_exports);
var import_hono = require("hono");
var import_errors = require("../errors.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_errors2 = require("../../core/errors.js");
var import_logRing = require("../../core/logRing.js");
var import_logRepository = require("../../database/repositories/logRepository.js");
var import_bot = require("../../lib/bot/index.js");
var import_shared = require("@testify/shared");
const analytics = new import_hono.Hono();
analytics.use("*", import_session.requireOwner);
const UNAVAILABLE = {
  off: "Analytics are read from Shardlens, which needs its address and a read key.",
  refused: "Shardlens refused the key.",
  unreachable: "Shardlens did not answer.",
  audit_off: "The collector is not in audit mode, so it keeps no record of who ran what."
};
async function fromShardlens(work) {
  try {
    return await work();
  } catch (error) {
    if (error instanceof import_bot.AnalyticsUnavailable) {
      throw new import_errors.ApiProblem(503, `analytics_${error.problem}`, UNAVAILABLE[error.problem]);
    }
    throw error;
  }
}
analytics.get("/usage", async (context) => {
  const { days } = (0, import_validate.parseQuery)(context, import_shared.analyticsQuery);
  return context.json(await fromShardlens(() => (0, import_bot.usageReport)(context.get("client"), days)));
});
analytics.get("/audience", async (context) => {
  const { days, tz } = (0, import_validate.parseQuery)(context, import_shared.analyticsZoneQuery);
  return context.json(await fromShardlens(() => (0, import_bot.audienceReport)(context.get("client"), days, tz)));
});
analytics.get("/growth", async (context) => {
  const { days } = (0, import_validate.parseQuery)(context, import_shared.analyticsQuery);
  return context.json(await fromShardlens(() => (0, import_bot.growthReport)(context.get("client"), days)));
});
analytics.get("/panels", async (context) => {
  const { days } = (0, import_validate.parseQuery)(context, import_shared.analyticsQuery);
  return context.json(await fromShardlens(() => (0, import_bot.panelsReport)(context.get("client"), days)));
});
analytics.get("/activity", async (context) => {
  const { days } = (0, import_validate.parseQuery)(context, import_shared.analyticsQuery);
  return context.json(await fromShardlens(() => (0, import_bot.botActivityReport)(context.get("client"), days)));
});
analytics.get("/reliability", async (context) => {
  const { days } = (0, import_validate.parseQuery)(context, import_shared.analyticsQuery);
  return context.json(await fromShardlens(() => (0, import_bot.reliabilityReport)(context.get("client"), days)));
});
function knownCommands(client, names) {
  const unknown = names.find((name) => name !== void 0 && !client.commands.has(name));
  if (unknown !== void 0) throw new import_errors.ApiProblem(400, "unknown_command", "That is not one of the bot's commands.");
}
analytics.get("/commands/:name", async (context) => {
  const { days } = (0, import_validate.parseQuery)(context, import_shared.analyticsQuery);
  const { name } = (0, import_validate.parseParams)(context, import_shared.commandParam);
  const client = context.get("client");
  knownCommands(client, [name]);
  return context.json(await fromShardlens(() => (0, import_bot.commandReport)(client, name, days)));
});
analytics.get(
  "/setup",
  async (context) => context.json(await fromShardlens(() => (0, import_bot.collectorSetup)(context.get("client"))))
);
analytics.get("/funnel", async (context) => {
  const query = (0, import_validate.parseQuery)(context, import_shared.funnelQuery);
  const client = context.get("client");
  knownCommands(client, query.steps);
  return context.json(await fromShardlens(() => (0, import_bot.funnelReport)(client, query)));
});
analytics.get("/retention", async (context) => {
  const query = (0, import_validate.parseQuery)(context, import_shared.retentionQuery);
  const client = context.get("client");
  knownCommands(client, [query.start, query.back]);
  return context.json(await fromShardlens(() => (0, import_bot.retentionReport)(client, query)));
});
analytics.post("/runs", async (context) => {
  const body = await (0, import_validate.parseBody)(context, import_shared.runsBody);
  const client = context.get("client");
  knownCommands(client, [body.command]);
  return context.json(await fromShardlens(() => (0, import_bot.readRuns)(client, body)));
});
analytics.get("/live", (context) => context.json((0, import_bot.liveFeedFor)(context.get("client")).read()));
analytics.get("/runs/top", async (context) => {
  const { window } = (0, import_validate.parseQuery)(context, import_shared.topRunnersQuery);
  return context.json(await fromShardlens(() => (0, import_bot.readTopRunners)(context.get("client"), window)));
});
analytics.get("/guilds/:guildId", async (context) => {
  const { days } = (0, import_validate.parseQuery)(context, import_shared.analyticsQuery);
  const client = context.get("client");
  const guild = botGuild(client, (0, import_validate.parseParams)(context, import_shared.guildIdParam).guildId);
  return context.json(await fromShardlens(() => (0, import_bot.guildUsageReport)(client, guild, days)));
});
analytics.get("/logs", async (context) => {
  const { limit, level, q, run } = (0, import_validate.parseQuery)(context, import_shared.logQuery);
  const loggerLevel = context.get("env").LOG_LEVEL;
  const capacity = import_shared.LOG_LIMITS.linesPerRun;
  if (run === void 0 || run === import_logRing.logRing.run.id) {
    const { lines, matched } = import_logRing.logRing.recent({ limit, minLevel: level, ...q === void 0 ? {} : { search: q } });
    const body2 = {
      run: import_logRing.logRing.run.id,
      current: true,
      lines: lines.map((record) => ({
        at: new Date(record.at).toISOString(),
        level: record.level,
        message: record.message,
        context: record.context
      })),
      buffered: import_logRing.logRing.size,
      capacity,
      // Nothing below this is ever written, so an empty list at `trace` means the bot is quiet rather than broken.
      loggerLevel,
      matched
    };
    return context.json(body2);
  }
  if (await (0, import_logRepository.findLogRun)(run) === null) throw (0, import_errors.notFound)("log_run_not_found", "There are no logs for that run.");
  const stored = await (0, import_logRepository.readLogLines)(run, {
    limit,
    minRank: import_shared.LOG_LEVEL_RANK[level],
    ...q === void 0 ? {} : { search: q }
  });
  const body = {
    run,
    current: false,
    lines: stored.lines.map((line) => ({
      at: line.at.toISOString(),
      level: line.level,
      message: line.message,
      context: storedContext(line.context)
    })),
    buffered: stored.held,
    capacity,
    loggerLevel,
    matched: stored.matched
  };
  return context.json(body);
});
analytics.get("/logs/runs", async (context) => {
  const { level, q } = (0, import_validate.parseQuery)(context, import_shared.logRunsQuery);
  const search = q === void 0 || q === "" ? void 0 : { minRank: import_shared.LOG_LEVEL_RANK[level], text: q };
  const tally = import_logRing.logRing.tally();
  const current = {
    id: import_logRing.logRing.run.id,
    startedAt: new Date(import_logRing.logRing.run.startedAt).toISOString(),
    endedAt: null,
    lastAt: tally.lastAt === null ? null : new Date(tally.lastAt).toISOString(),
    version: (0, import_bot.botVersion)(),
    current: true,
    matched: search === void 0 ? null : import_logRing.logRing.recent({ limit: 1, minLevel: level, search: search.text }).matched,
    lines: import_logRing.logRing.size,
    errors: tally.errors,
    warnings: tally.warnings
  };
  let past = [];
  let pastUnavailable = false;
  try {
    past = (await (0, import_logRepository.listLogRuns)(search)).filter((entry) => entry.run !== current.id).map((entry) => ({
      id: entry.run,
      startedAt: entry.startedAt.toISOString(),
      endedAt: entry.endedAt?.toISOString() ?? null,
      lastAt: entry.lastAt?.toISOString() ?? null,
      version: entry.version,
      current: false,
      matched: entry.matched,
      lines: entry.lines,
      errors: entry.errors,
      warnings: entry.warnings
    }));
  } catch (error) {
    context.get("client").logger.debug({ err: (0, import_errors2.toError)(error) }, "[LOGS] Past runs could not be read.");
    pastUnavailable = true;
  }
  const body = {
    runs: [current, ...past].slice(0, import_shared.LOG_LIMITS.runsKept),
    kept: import_shared.LOG_LIMITS.runsKept,
    pastUnavailable
  };
  return context.json(body);
});
function storedContext(text) {
  try {
    const parsed = JSON.parse(text);
    return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}
analytics.get("/runtime", (context) => context.json((0, import_bot.runtimeInfo)(context.get("client"))));
function botGuild(client, guildId) {
  const guild = client.guilds.cache.get(guildId);
  if (guild === void 0) throw (0, import_errors.notInGuild)();
  return guild;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  analytics
});
//# sourceMappingURL=analytics.js.map