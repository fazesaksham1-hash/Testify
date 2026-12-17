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
var usageReport_util_exports = {};
__export(usageReport_util_exports, {
  commandReport: () => commandReport,
  dailyOf: () => dailyOf,
  guildActivity: () => guildActivity,
  guildUsageReport: () => guildUsageReport,
  oneGuildActivity: () => oneGuildActivity,
  orUnavailable: () => orUnavailable,
  usageReport: () => usageReport
});
module.exports = __toCommonJS(usageReport_util_exports);
var import_discord = require("discord.js");
var import_errors = require("../../core/errors.js");
var import_earlierUsageRepository = require("../../database/repositories/earlierUsageRepository.js");
var import_shardlens = require("./shardlens.util.js");
var import_shardlensReader = require("./shardlensReader.util.js");
var import_usageSections = require("./usageSections.util.js");
var import_shared = require("@testify/shared");
const TOP = 10;
const PREFIX_KIND = "message_command";
const SNOWFLAKE = /^\d{17,20}$/;
function add(into, key, count) {
  into.set(key, (into.get(key) ?? 0) + count);
}
function countsOf(values) {
  const counts = /* @__PURE__ */ new Map();
  for (const { value, count } of values) add(counts, value, count);
  return counts;
}
function rowsOf(rows) {
  const counts = /* @__PURE__ */ new Map();
  for (const { key, value } of rows) add(counts, key, value ?? 0);
  return counts;
}
const total = (counts) => [...counts.values()].reduce((sum, count) => sum + count, 0);
async function earlier(client, work, none) {
  try {
    return await work;
  } catch (error) {
    client.logger.debug({ err: (0, import_errors.toError)(error) }, "[ANALYTICS] The counts from before Shardlens could not be read.");
    return none;
  }
}
const firstDay = (days, now) => (0, import_shardlensReader.windowDays)(days, now)[0] ?? "";
function addTallies(into, rows) {
  for (const row of rows) {
    const tally = into.get(row.key) ?? { count: 0, failures: 0 };
    into.set(row.key, { count: tally.count + row.count, failures: tally.failures + row.failures });
  }
}
function addGuildCounts(into, rows) {
  for (const row of rows) if (SNOWFLAKE.test(row.key)) add(into, row.key, row.count);
  return into;
}
function withEarlierDays(days, rows) {
  const byDay = new Map(rows.map((row) => [row.key, row]));
  return days.map((day) => {
    const before = byDay.get(day.day);
    if (before === void 0) return day;
    return { day: day.day, count: day.count + before.count, failures: day.failures + before.failures };
  });
}
function withEarlierSurfaces(surfaces, rows) {
  const count = (surface) => rows.find((row) => row.key === surface)?.count ?? 0;
  return { slash: surfaces.slash + count("slash"), prefix: surfaces.prefix + count("prefix") };
}
const countedIn = (uses) => uses.byDay.reduce((sum, day) => sum + day.count, 0);
function dailyOf(days, now, points) {
  const byDay = new Map((0, import_shardlensReader.windowDays)(days, now).map((day) => [day, { count: 0, failures: 0 }]));
  for (const point of points) {
    const day = byDay.get(point.t.slice(0, 10));
    if (day === void 0) continue;
    day.count += point.value;
    if (point.key !== "ok") day.failures += point.value;
  }
  return [...byDay].map(([day, { count, failures }]) => ({ day, count, failures }));
}
function categoryOf(client, name) {
  const command = client.commands.get(name) ?? client.commands.get(client.contextMenus.get(name)?.switchedBy ?? "");
  return command?.category ?? "unknown";
}
const isMenu = (client, name) => client.contextMenus.has(name);
function commandRows(client, tallies2) {
  return [...tallies2].filter(([, tally]) => tally.count > 0).map(([command, tally]) => ({
    command,
    category: categoryOf(client, command),
    menu: isMenu(client, command),
    ...tally
  })).sort((a, b) => b.count - a.count || a.command.localeCompare(b.command));
}
function leastUsed(client, tallies2) {
  return [...client.commands.values()].map((command) => ({
    command: command.name,
    category: command.category,
    menu: false,
    count: tallies2.get(command.name)?.count ?? 0,
    failures: tallies2.get(command.name)?.failures ?? 0
  })).sort((a, b) => a.count - b.count || a.command.localeCompare(b.command)).slice(0, TOP);
}
function guildRow(guild, count) {
  return {
    guildId: guild.id,
    name: guild.name,
    iconUrl: guild.iconURL({ size: 64 }),
    memberCount: guild.memberCount,
    count
  };
}
function knownGuilds(client, counts) {
  return [...counts].filter(([, count]) => count > 0).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).flatMap(([guildId, count]) => {
    const guild = client.guilds.cache.get(guildId);
    return guild === void 0 ? [] : [guildRow(guild, count)];
  }).slice(0, TOP);
}
const byKind = (filters = []) => ({
  kind: "top",
  metric: "interactions",
  groupBy: "kind",
  filters,
  limit: import_shardlensReader.ALL_ROWS
});
function surfacesOf(rows) {
  let slash = 0;
  let prefix = 0;
  for (const { key, value } of rows) {
    if (key === PREFIX_KIND) prefix += value ?? 0;
    else slash += value ?? 0;
  }
  return { slash, prefix };
}
async function usageReport(client, days, now = Date.now()) {
  const reader = (0, import_shardlensReader.readerFor)(client);
  const ask = (0, import_shardlensReader.askFor)(client, days, now);
  const since = firstDay(days, now);
  const [
    commands,
    typical,
    byDay,
    kinds,
    byGuild,
    screens,
    dashboardByGuild,
    meta,
    before,
    screensBefore,
    viewsBefore
  ] = await Promise.all([
    ask({ kind: "commands" }),
    ask({ kind: "top", metric: "interactions", groupBy: "command", stat: "p50", limit: import_shardlensReader.ALL_ROWS }),
    ask((0, import_shardlensReader.dailySeries)("interactions", { groupBy: "outcome" })),
    ask(byKind()),
    ask({ kind: "top", metric: "interactions", groupBy: "guild", limit: import_shardlensReader.ALL_ROWS }),
    ask((0, import_shardlensReader.eventProps)(import_shardlens.LENS_EVENTS.screen, "route")),
    ask((0, import_shardlensReader.eventProps)(import_shardlens.LENS_EVENTS.server, "server")),
    reader.meta(),
    earlier(client, (0, import_earlierUsageRepository.earlierUses)(since), import_earlierUsageRepository.NO_EARLIER_USES),
    earlier(client, (0, import_earlierUsageRepository.earlierScreenViews)(since), []),
    earlier(client, (0, import_earlierUsageRepository.earlierDashboardViews)(since), [])
  ]);
  const tallies2 = /* @__PURE__ */ new Map();
  for (const row of commands.rows) {
    if (row.runs === 0) continue;
    tallies2.set(row.command, { count: row.runs, failures: Math.round(row.runs * (row.errorRate ?? 0)) });
  }
  addTallies(tallies2, before.byCommand);
  const guilds = addGuildCounts(rowsOf(byGuild.rows.filter((row) => SNOWFLAKE.test(row.key))), before.byGuild);
  const dailyRuns = withEarlierDays(dailyOf(days, now, byDay.points), before.byDay);
  const surfaces = withEarlierSurfaces(surfacesOf(kinds.rows), before.bySurface);
  const typicalMs = rowsOf(typical.rows);
  const ranked = commandRows(client, tallies2);
  const screenCounts = countsOf(screens.values);
  for (const row of screensBefore) add(screenCounts, row.key, row.count);
  return {
    days,
    runs: surfaces.slash + surfaces.prefix,
    failures: dailyRuns.reduce((sum, day) => sum + day.failures, 0),
    activeGuilds: [...guilds.values()].filter((count) => count > 0).length,
    commandsUsed: ranked.length,
    commandsTotal: client.commands.size,
    surfaces,
    daily: dailyRuns,
    mostUsed: ranked.slice(0, TOP),
    leastUsed: leastUsed(client, tallies2),
    busiestGuilds: knownGuilds(client, guilds),
    dashboardGuilds: knownGuilds(client, addGuildCounts(countsOf(dashboardByGuild.values), viewsBefore)),
    detailDays: Math.min(days, meta.rawRetentionDays),
    countedBefore: countedIn(before),
    // Only an interaction has Discord waiting on a reply, so a command run only with the prefix has no time here.
    slowest: commands.rows.flatMap(
      (row) => row.runs > 0 && row.p95Ms !== null ? [
        {
          command: row.command,
          category: categoryOf(client, row.command),
          menu: isMenu(client, row.command),
          runs: row.runs,
          typicalMs: Math.round(typicalMs.get(row.command) ?? row.p95Ms),
          slowMs: Math.round(row.p95Ms)
        }
      ] : []
    ).sort((a, b) => b.slowMs - a.slowMs || a.command.localeCompare(b.command)).slice(0, TOP),
    screens: [...screenCounts].filter(([route, count]) => (0, import_shared.isScreenRoute)(route) && count > 0).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, TOP).map(([route, count]) => ({ route, count })),
    collector: reader.collector ?? ""
  };
}
async function guildUsageReport(client, guild, days, now = Date.now()) {
  const reader = (0, import_shardlensReader.readerFor)(client);
  const ask = (0, import_shardlensReader.askFor)(client, days, now);
  const here = (0, import_shardlensReader.serverFilter)(guild.id);
  const since = firstDay(days, now);
  const [byDay, byCommand, failedByCommand, kinds, dashboard, server, meta, before, viewsBefore] = await Promise.all([
    ask((0, import_shardlensReader.dailySeries)("interactions", { groupBy: "outcome", filters: here })),
    ask({ kind: "top", metric: "interactions", groupBy: "command", filters: here, limit: import_shardlensReader.ALL_ROWS }),
    ask({
      kind: "top",
      metric: "interactions",
      groupBy: "command",
      filters: [...here, { field: "outcome", op: "in", value: import_shardlensReader.FAILED_OUTCOMES }],
      limit: import_shardlensReader.ALL_ROWS
    }),
    ask(byKind(here)),
    ask((0, import_shardlensReader.eventProps)(import_shardlens.LENS_EVENTS.server, (0, import_shardlens.serverKey)(guild.id))),
    reader.query({ kind: "server", guild: guild.id }),
    reader.meta(),
    earlier(client, (0, import_earlierUsageRepository.earlierUses)(since, guild.id), import_earlierUsageRepository.NO_EARLIER_USES),
    earlier(client, (0, import_earlierUsageRepository.earlierDashboardViews)(since, guild.id), [])
  ]);
  const failures = rowsOf(failedByCommand.rows);
  const tallies2 = new Map(
    [...rowsOf(byCommand.rows)].map(([command, count]) => [command, { count, failures: failures.get(command) ?? 0 }])
  );
  addTallies(tallies2, before.byCommand);
  const commands = commandRows(client, tallies2);
  const surfaces = withEarlierSurfaces(surfacesOf(kinds.rows), before.bySurface);
  const runs = surfaces.slash + surfaces.prefix;
  return {
    guild: { ...guildRow(guild, runs), joinedAt: guild.joinedAt.toISOString() },
    days,
    detailDays: Math.min(days, meta.rawRetentionDays),
    countedBefore: countedIn(before),
    runs,
    failures: commands.reduce((sum, row) => sum + row.failures, 0),
    surfaces,
    daily: withEarlierDays(dailyOf(days, now, byDay.points), before.byDay),
    commands,
    dashboardViews: total(countsOf(dashboard.values)) + viewsBefore.reduce((sum, row) => sum + row.count, 0),
    people: server.found ? server.uniqueUsersThisPeriod ?? null : null,
    profile: server.found ? profileOf(server) : null,
    collector: reader.collector ?? ""
  };
}
function profileOf(server) {
  const bits = server.missingPermissions;
  return {
    sizeAtJoin: server.profile?.sizeAtJoin ?? null,
    firstCommandAt: server.profile?.firstCommandAt ?? null,
    lastCommandAt: server.profile?.lastCommandAt ?? null,
    missingPermissions: bits === null || bits === void 0 ? [] : new import_discord.PermissionsBitField(BigInt(bits)).toArray(),
    history: server.events.slice(0, TOP).map((event) => ({ at: event.ts, kind: event.kind, atStartup: event.detectedAtStartup }))
  };
}
async function commandReport(client, name, days, now = Date.now()) {
  const reader = (0, import_shardlensReader.readerFor)(client);
  const ask = (0, import_shardlensReader.askFor)(client, days, now);
  const [detail, byDay] = await Promise.all([
    ask({ kind: "command", name }),
    ask((0, import_shardlensReader.dailySeries)("interactions", { groupBy: "outcome", filters: [{ field: "command", op: "eq", value: name }] }))
  ]);
  const { totals } = detail;
  return {
    command: name,
    category: categoryOf(client, name),
    days,
    from: detail.from,
    daily: dailyOf(days, now, byDay.points),
    totals: {
      runs: totals.runs,
      ok: totals.ok,
      errors: totals.error,
      late: totals.timeout,
      noResponse: totals.noResponse,
      deferRate: totals.deferRate,
      ephemeralRate: totals.ephemeralRate,
      over3sRate: totals.over3sRate,
      handlerP95Ms: totals.handlerP95Ms,
      firstAt: totals.firstSeen,
      lastAt: totals.lastSeen
    },
    latency: detail.latencyHistogram,
    kinds: (0, import_usageSections.tallies)(detail.kinds),
    subcommands: (0, import_usageSections.tallies)(detail.subcommands),
    options: (0, import_usageSections.tallies)(detail.options),
    optionValues: detail.optionValues.slice(0, TOP * 2),
    tiers: (0, import_usageSections.tallies)(detail.memberTiers),
    installs: (0, import_usageSections.tallies)(detail.installs),
    contexts: (0, import_usageSections.tallies)(detail.contexts),
    channelTypes: (0, import_usageSections.tallies)(detail.channelTypes),
    locales: (0, import_usageSections.tallies)(detail.locales),
    servers: knownGuilds(client, rowsOf(detail.topServers.filter((row) => SNOWFLAKE.test(row.key)))),
    components: componentsOf(client, detail.components),
    forms: (0, import_usageSections.formsByHandler)(client, detail.modals),
    collector: reader.collector ?? ""
  };
}
function componentsOf(client, rows) {
  const counts = /* @__PURE__ */ new Map();
  for (const { key, kind, value } of rows) {
    const handler = (0, import_shardlens.ownHandlerName)(client, key);
    if (handler === null) continue;
    const row = counts.get(`${kind} ${handler}`) ?? { handler, kind, count: 0 };
    row.count += value;
    counts.set(`${kind} ${handler}`, row);
  }
  return [...counts.values()].sort((a, b) => b.count - a.count || a.handler.localeCompare(b.handler)).slice(0, TOP);
}
async function guildActivity(client, days, now = Date.now()) {
  const ask = (0, import_shardlensReader.askFor)(client, days, now);
  const since = firstDay(days, now);
  const [commands, dashboard, before, viewsBefore] = await Promise.all([
    ask({ kind: "top", metric: "interactions", groupBy: "guild", limit: import_shardlensReader.ALL_ROWS }),
    ask((0, import_shardlensReader.eventProps)(import_shardlens.LENS_EVENTS.server, "server")),
    earlier(client, (0, import_earlierUsageRepository.earlierUses)(since), import_earlierUsageRepository.NO_EARLIER_USES),
    earlier(client, (0, import_earlierUsageRepository.earlierDashboardViews)(since), [])
  ]);
  return {
    commands: addGuildCounts(rowsOf(commands.rows.filter((row) => SNOWFLAKE.test(row.key))), before.byGuild),
    dashboard: addGuildCounts(countsOf(dashboard.values), viewsBefore)
  };
}
async function oneGuildActivity(client, guildId, days, now = Date.now()) {
  const ask = (0, import_shardlensReader.askFor)(client, days, now);
  const since = firstDay(days, now);
  const [commands, dashboard, before, viewsBefore] = await Promise.all([
    ask({ kind: "top", metric: "interactions", groupBy: "outcome", filters: (0, import_shardlensReader.serverFilter)(guildId) }),
    ask((0, import_shardlensReader.eventProps)(import_shardlens.LENS_EVENTS.server, (0, import_shardlens.serverKey)(guildId))),
    earlier(client, (0, import_earlierUsageRepository.earlierUses)(since, guildId), import_earlierUsageRepository.NO_EARLIER_USES),
    earlier(client, (0, import_earlierUsageRepository.earlierDashboardViews)(since, guildId), [])
  ]);
  return {
    commands: total(rowsOf(commands.rows)) + countedIn(before),
    dashboard: total(countsOf(dashboard.values)) + viewsBefore.reduce((sum, row) => sum + row.count, 0)
  };
}
async function orUnavailable(work) {
  try {
    return { value: await work, problem: null };
  } catch (error) {
    if (error instanceof import_shardlensReader.AnalyticsUnavailable) return { value: null, problem: error.problem };
    throw error;
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  commandReport,
  dailyOf,
  guildActivity,
  guildUsageReport,
  oneGuildActivity,
  orUnavailable,
  usageReport
});
//# sourceMappingURL=usageReport.util.js.map