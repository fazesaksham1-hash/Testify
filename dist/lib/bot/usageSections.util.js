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
var usageSections_util_exports = {};
__export(usageSections_util_exports, {
  audienceReport: () => audienceReport,
  botActivityReport: () => botActivityReport,
  collectorSetup: () => collectorSetup,
  formsByHandler: () => formsByHandler,
  funnelReport: () => funnelReport,
  growthReport: () => growthReport,
  panelsReport: () => panelsReport,
  reliabilityReport: () => reliabilityReport,
  retentionReport: () => retentionReport,
  tallies: () => tallies
});
module.exports = __toCommonJS(usageSections_util_exports);
var import_shardlens = require("./shardlens.util.js");
var import_shardlensReader = require("./shardlensReader.util.js");
var import_shared = require("@testify/shared");
const SHOWN = 15;
const MAX_COHORT_WEEK = 13;
const LATE = /* @__PURE__ */ new Set(["timeout", "no_response"]);
const byCount = (a, b) => b.count - a.count || a.key.localeCompare(b.key);
function tallies(rows, limit = SHOWN) {
  const counts = /* @__PURE__ */ new Map();
  for (const { key, value } of rows) {
    if (key === null || key === "" || value <= 0) continue;
    counts.set(key, (counts.get(key) ?? 0) + value);
  }
  return [...counts].map(([key, count]) => ({ key, count })).sort(byCount).slice(0, limit);
}
const valuesOf = (answer) => tallies(answer.values.map(({ value, count }) => ({ key: value === "null" ? null : value, value: count })));
const sum = (points) => points.reduce((total, point) => total + point.value, 0);
async function audienceReport(client, days, timezone, now = Date.now()) {
  const ask = (0, import_shardlensReader.askFor)(client, days, now);
  const [audience, heat] = await Promise.all([
    ask({ kind: "audience" }),
    ask({ kind: "heatmap", metric: "interactions", timezone })
  ]);
  const byDay = new Map(audience.daily.map((row) => [row.day, row]));
  const languages = [...client.guilds.cache.values()].map((guild) => ({ key: guild.preferredLocale, value: 1 }));
  return {
    days,
    daily: (0, import_shardlensReader.windowDays)(days, now).map((day) => ({
      day,
      users: byDay.get(day)?.users ?? 0,
      newUsers: byDay.get(day)?.newUsers ?? 0
    })),
    stickiness: audience.stickiness,
    userLanguages: tallies(audience.splits.locale ?? []),
    serverLanguages: tallies(languages),
    tiers: tallies(audience.splits.tier ?? []),
    contexts: tallies(audience.splits.context ?? []),
    hours: {
      timezone,
      cells: heat.cells.filter((cell) => cell.value > 0).map((cell) => ({ weekday: cell.weekday, hour: cell.hour, count: cell.value }))
    },
    weekly: [...audience.weekly].sort((a, b) => a.week.localeCompare(b.week)),
    periods: [...audience.periods].sort((a, b) => a.period.localeCompare(b.period)),
    installs: tallies(audience.splits.install ?? [])
  };
}
const buckets = (rows) => rows.filter((row) => row.servers > 0).map((row) => ({ key: row.bucket, count: row.servers }));
function serverCohorts(rows) {
  const byCohort = /* @__PURE__ */ new Map();
  for (const { cohort, week, servers } of rows) {
    if (!Number.isInteger(week) || week < 0 || week > MAX_COHORT_WEEK) continue;
    const weeks = byCohort.get(cohort) ?? [];
    weeks[week] = servers;
    byCohort.set(cohort, weeks);
  }
  return [...byCohort].sort(([a], [b]) => a.localeCompare(b)).map(([cohort, weeks]) => ({ cohort, weeks: Array.from({ length: weeks.length }, (_, week) => weeks[week] ?? 0) }));
}
async function growthReport(client, days, now = Date.now()) {
  const ask = (0, import_shardlensReader.askFor)(client, days, now);
  const [growth, installs] = await Promise.all([
    ask({ kind: "growth", timezone: "UTC" }),
    ask({ kind: "installs", timezone: "UTC" })
  ]);
  const window = (0, import_shardlensReader.windowDays)(days, now);
  const byDay = new Map(growth.daily.map((row) => [row.day, row]));
  const daily = window.map((day) => ({
    day,
    joins: byDay.get(day)?.joins ?? 0,
    leaves: byDay.get(day)?.leaves ?? 0
  }));
  const discordBy = new Map(growth.approximateGuilds.map((row) => [row.day, row.value]));
  const installsBy = new Map(installs.daily.map((row) => [row.day, row]));
  return {
    days,
    daily,
    joins: daily.reduce((total, day) => total + day.joins, 0),
    leaves: daily.reduce((total, day) => total + day.leaves, 0),
    activation: {
      joined: growth.activation.joined ?? 0,
      activated: growth.activation.activated ?? 0,
      rate: growth.activation.rate
    },
    installs: growth.installs ?? null,
    sizeAtInstall: buckets(growth.sizeAtInstall),
    lifetimes: buckets(growth.lifetimes),
    serverCount: growth.serverCount,
    detected: {
      joins: growth.daily.reduce((total, row) => total + (row.joinsDetected ?? 0), 0),
      leaves: growth.daily.reduce((total, row) => total + (row.leavesDetected ?? 0), 0)
    },
    discordCount: window.map((day) => ({ day, value: discordBy.get(day) ?? null })),
    cohorts: serverCohorts(growth.cohorts),
    installsFromDiscord: {
      webhookStatus: installs.webhookStatus,
      daily: window.map((day) => ({
        day,
        serverInstalls: installsBy.get(day)?.serverInstalls ?? 0,
        userInstalls: installsBy.get(day)?.userInstalls ?? 0,
        userRemovals: installsBy.get(day)?.userRemovals ?? 0
      })),
      scopes: tallies(installs.scopes.map((row) => ({ key: row.scope, value: row.installs })))
    }
  };
}
function formsByHandler(client, rows) {
  const forms = /* @__PURE__ */ new Map();
  for (const { customId, shown, submitted } of rows) {
    const handler = (0, import_shardlens.ownHandler)(client, customId);
    if (handler === null) continue;
    const row = forms.get(handler.id) ?? { id: handler.id, shown: 0, submitted: 0 };
    row.shown += shown;
    row.submitted += submitted;
    forms.set(handler.id, row);
  }
  return [...forms.values()].filter((row) => row.shown > 0).sort((a, b) => abandoned(b) - abandoned(a) || b.shown - a.shown || a.id.localeCompare(b.id)).slice(0, SHOWN);
}
async function panelsReport(client, days, now = Date.now()) {
  const ask = (0, import_shardlensReader.askFor)(client, days, now);
  const top = (metric, filters = []) => ({
    kind: "top",
    metric,
    groupBy: "custom_id",
    filters,
    limit: import_shardlensReader.ALL_ROWS
  });
  const [pressed, failed, shown, submitted] = await Promise.all([
    ask(top("components")),
    ask(top("components", [{ field: "outcome", op: "in", value: import_shardlensReader.FAILED_OUTCOMES }])),
    ask(top("modals.shown")),
    ask(top("modals.submitted"))
  ]);
  const rows = /* @__PURE__ */ new Map();
  const rowOf = (id) => {
    let row = rows.get(id);
    if (row === void 0) {
      row = { id, presses: 0, failures: 0, actions: [], byAction: /* @__PURE__ */ new Map() };
      rows.set(id, row);
    }
    return row;
  };
  for (const { key, value } of pressed.rows) {
    const handler = (0, import_shardlens.ownHandler)(client, key);
    if (handler === null) continue;
    const row = rowOf(handler.id);
    row.presses += value ?? 0;
    if (handler.action !== "") {
      row.byAction.set(handler.action, (row.byAction.get(handler.action) ?? 0) + (value ?? 0));
    }
  }
  for (const { key, value } of failed.rows) {
    const handler = (0, import_shardlens.ownHandler)(client, key);
    if (handler !== null) rowOf(handler.id).failures += value ?? 0;
  }
  return {
    days,
    buttons: [...rows.values()].filter((row) => row.presses > 0).map(({ byAction, ...row }) => ({
      ...row,
      actions: [...byAction].map(([key, count]) => ({ key, count })).sort(byCount)
    })).sort((a, b) => b.presses - a.presses || a.id.localeCompare(b.id)).slice(0, SHOWN),
    forms: formsByHandler(client, [
      ...shown.rows.map((row) => ({ customId: row.key, shown: row.value ?? 0, submitted: 0 })),
      ...submitted.rows.map((row) => ({ customId: row.key, shown: 0, submitted: row.value ?? 0 }))
    ])
  };
}
const abandoned = (row) => Math.max(0, row.shown - row.submitted);
async function botActivityReport(client, days, now = Date.now()) {
  const ask = (0, import_shardlensReader.askFor)(client, days, now);
  const reader = (0, import_shardlensReader.readerFor)(client);
  const total = async (name) => sum((await ask((0, import_shardlensReader.dailySeries)("custom", { name }))).points);
  const values = async (name, prop) => valuesOf(await ask((0, import_shardlensReader.eventProps)(name, prop)));
  const [
    [played, skipped, refused, answered, unanswered, refusals, changes],
    automatic,
    [sources, skipCauses, refuseCauses, answeredBy, refusedBy, articles, reasons, commands, screens, ways],
    meta,
    events
  ] = await Promise.all([
    Promise.all(
      [
        import_shardlens.LENS_EVENTS.musicPlayed,
        import_shardlens.LENS_EVENTS.musicSkipped,
        import_shardlens.LENS_EVENTS.musicRefused,
        import_shardlens.LENS_EVENTS.supportAnswered,
        import_shardlens.LENS_EVENTS.supportRefused,
        import_shardlens.LENS_EVENTS.commandRefused,
        import_shardlens.LENS_EVENTS.dashboardChange
      ].map(total)
    ),
    Promise.all(import_shared.AUTOMATIC_ACTIONS.map(async (action) => ({ action, count: await total(action) }))),
    Promise.all([
      values(import_shardlens.LENS_EVENTS.musicPlayed, "source"),
      values(import_shardlens.LENS_EVENTS.musicSkipped, "cause"),
      values(import_shardlens.LENS_EVENTS.musicRefused, "cause"),
      values(import_shardlens.LENS_EVENTS.supportAnswered, "by"),
      values(import_shardlens.LENS_EVENTS.supportRefused, "by"),
      values(import_shardlens.LENS_EVENTS.supportAnswered, "article"),
      values(import_shardlens.LENS_EVENTS.commandRefused, "reason"),
      values(import_shardlens.LENS_EVENTS.commandRefused, "command"),
      values(import_shardlens.LENS_EVENTS.dashboardChange, "screen"),
      values(import_shardlens.LENS_EVENTS.dashboardChange, "how")
    ]),
    reader.meta(),
    ask({ kind: "events" })
  ]);
  const causes = tallies([...skipCauses, ...refuseCauses].map(({ key, count }) => ({ key, value: count }))).flatMap(
    ({ key, count }) => {
      const [source = "", reason = ""] = key.split("/");
      return source === "" || reason === "" ? [] : [{ source, reason, count }];
    }
  );
  return {
    days,
    detailDays: Math.min(days, meta.rawRetentionDays),
    music: { played: played ?? 0, skipped: skipped ?? 0, refused: refused ?? 0, sources, causes },
    support: { answered: answered ?? 0, refused: unanswered ?? 0, answeredBy, refusedBy, articles },
    refusals: { total: refusals ?? 0, reasons, commands },
    automatic,
    changes: { total: changes ?? 0, screens, ways },
    events: events.rows.map((row) => ({ name: row.name, count: row.count, people: row.users, lastAt: row.lastSeen }))
  };
}
const dayOf = (t) => t.slice(0, 10);
async function reliabilityReport(client, days, now = Date.now()) {
  const ask = (0, import_shardlensReader.askFor)(client, days, now);
  const daily = (name) => ask({ kind: "gauge", name, interval: "day", timezone: "UTC" });
  const [reliability, outcomes, limits, ping, memory, eventLoop, bursts] = await Promise.all([
    ask({ kind: "reliability" }),
    ask((0, import_shardlensReader.dailySeries)("interactions", { groupBy: "outcome" })),
    ask((0, import_shardlensReader.dailySeries)("rest.ratelimits")),
    daily("shard.ping_ms"),
    daily("memory.rss_bytes"),
    daily("eventloop.p99_ms"),
    ask({ kind: "bursts" })
  ]);
  const window = (0, import_shardlensReader.windowDays)(days, now);
  const runs = new Map(window.map((day) => [day, { day, runs: 0, errors: 0, late: 0 }]));
  for (const point of outcomes.points) {
    const day = runs.get(dayOf(point.t));
    if (day === void 0) continue;
    day.runs += point.value;
    if (point.key === "error") day.errors += point.value;
    if (point.key !== null && LATE.has(point.key)) day.late += point.value;
  }
  const limitedBy = /* @__PURE__ */ new Map();
  for (const point of limits.points) limitedBy.set(dayOf(point.t), (limitedBy.get(dayOf(point.t)) ?? 0) + point.value);
  const pingBy = new Map(ping.points.map((point) => [dayOf(point.t), point.value]));
  const gaugeDays = (points) => {
    const byDay = new Map(points.map((point) => [dayOf(point.t), point]));
    return window.map((day) => ({ day, value: byDay.get(day)?.value ?? null, max: byDay.get(day)?.max ?? null }));
  };
  const { invalidBudget, identify } = reliability;
  return {
    days,
    daily: [...runs.values()],
    totals: reliability.totals,
    from: reliability.from,
    errorsByCode: tallies(reliability.errorsByCode),
    rateLimits: {
      daily: window.map((day) => ({ day, count: limitedBy.get(day) ?? 0 })),
      routes: reliability.rateLimits.slice(0, SHOWN).map((row) => ({ route: row.route ?? "", scope: row.scope ?? "", count: row.count }))
    },
    shards: {
      now: reliability.shards.map((row) => ({ shard: row.shard, pingMs: Math.round(row.ping), stale: row.stale })),
      daily: window.map((day) => {
        const value = pingBy.get(day);
        return { day, pingMs: value === void 0 || value === null ? null : Math.round(value) };
      }),
      events: reliability.shardEvents.slice(0, SHOWN).map((row) => ({
        at: row.ts,
        shard: row.shard,
        state: row.state,
        closeCode: row.closeCode
      }))
    },
    rest: [...reliability.routes].sort((a, b) => b.calls - a.calls || a.route.localeCompare(b.route)).slice(0, SHOWN),
    invalidRequests: invalidBudget === null || invalidBudget === void 0 ? null : { used: invalidBudget.used, limit: invalidBudget.limit, share: invalidBudget.share },
    sessions: identify?.remaining === null || identify?.remaining === void 0 || identify.total === null ? null : { remaining: identify.remaining, total: identify.total },
    process: { memory: gaugeDays(memory.points), eventLoop: gaugeDays(eventLoop.points) },
    bursts: bursts.rows.slice(0, SHOWN)
  };
}
async function collectorSetup(client) {
  const reader = (0, import_shardlensReader.readerFor)(client);
  const [overview, meta] = await Promise.all([reader.query({ kind: "overview" }), reader.meta()]);
  const app = overview.app;
  const info = overview.appInfo;
  const added = (counts) => Object.values(counts).reduce((total, n) => total + n, 0);
  return {
    collector: reader.collector ?? "",
    inBot: client.lensTarget.inBot !== null,
    app: {
      name: app?.name ?? "",
      mode: app?.mode ?? (meta.mode === "audit" ? "audit" : "privacy"),
      saltPeriod: app?.saltPeriod ?? "month",
      timezone: app?.timezone ?? "UTC",
      rawRetentionDays: app?.rawRetentionDays ?? meta.rawRetentionDays,
      discordLogin: meta.discordLogin
    },
    checks: {
      ...overview.checklist,
      auditMode: (app?.mode ?? meta.mode) === "audit",
      auditKey: meta.auditKeyConfigured,
      activityKey: reader.readsActivity
    },
    lastEventAt: overview.lastEventAt,
    servers: overview.servers,
    people: overview.uniqueUsersThisPeriod,
    bot: info === null ? null : {
      at: info.ts,
      approxServers: info.approxGuilds,
      approxUserInstalls: info.approxUserInstalls,
      sessionsLeft: info.sessionStartRemaining,
      sessionsTotal: info.sessionStartTotal,
      nodeVersion: info.nodeVersion,
      libraryVersion: info.libVersion,
      sdkVersion: info.sdkVersion,
      release: info.release
    },
    instances: overview.sdkInstances.map((instance) => ({
      instance: instance.instance,
      at: instance.ts,
      shards: instance.shards,
      queued: instance.queueDepth,
      dropped: added(instance.dropped),
      failedSends: instance.failedFlushes,
      internalErrors: added(instance.internalErrors),
      sdkVersion: instance.sdkVersion
    }))
  };
}
async function funnelReport(client, query, now = Date.now()) {
  const ask = (0, import_shardlensReader.askFor)(client, query.days, now);
  const funnel = await ask({
    kind: "funnel",
    steps: query.steps.map(import_shardlensReader.commandStep),
    windowHours: query.hours,
    timezone: query.tz
  });
  return {
    days: query.days,
    hours: query.hours,
    steps: funnel.steps.map((row) => ({ command: row.name, users: row.users, medianSeconds: row.medianSeconds }))
  };
}
async function retentionReport(client, query, now = Date.now()) {
  const ask = (0, import_shardlensReader.askFor)(client, query.days, now);
  const retention = await ask({
    kind: "retention",
    start: (0, import_shardlensReader.commandStep)(query.start),
    return: query.back === void 0 ? "any" : (0, import_shardlensReader.commandStep)(query.back),
    interval: query.interval,
    timezone: query.tz
  });
  return {
    days: query.days,
    interval: query.interval,
    start: query.start,
    back: query.back ?? null,
    periods: retention.periods,
    cohorts: retention.cohorts
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  audienceReport,
  botActivityReport,
  collectorSetup,
  formsByHandler,
  funnelReport,
  growthReport,
  panelsReport,
  reliabilityReport,
  retentionReport,
  tallies
});
//# sourceMappingURL=usageSections.util.js.map