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
var shardlensAnswers_util_exports = {};
__export(shardlensAnswers_util_exports, {
  COLLECTOR_ANSWERS: () => COLLECTOR_ANSWERS,
  metaAnswer: () => metaAnswer
});
module.exports = __toCommonJS(shardlensAnswers_util_exports);
var import_zod = require("zod");
const count = import_zod.z.number().nullable().transform((value) => value ?? 0);
const maybe = import_zod.z.number().nullable().optional().transform((value) => value ?? null);
const bucketRows = import_zod.z.array(import_zod.z.object({ bucket: import_zod.z.string(), servers: count }));
const tallyRows = import_zod.z.array(import_zod.z.object({ key: import_zod.z.string().nullable(), value: count }));
const time = import_zod.z.string().max(40);
const later = (rows) => import_zod.z.array(rows).default([]);
const COLLECTOR_ANSWERS = {
  top: import_zod.z.object({
    rows: import_zod.z.array(import_zod.z.object({ key: import_zod.z.string(), value: import_zod.z.number().nullable(), count: count.optional() }))
  }),
  series: import_zod.z.object({ points: import_zod.z.array(import_zod.z.object({ t: import_zod.z.string(), key: import_zod.z.string().nullable(), value: count })) }),
  eventProps: import_zod.z.object({ values: import_zod.z.array(import_zod.z.object({ value: import_zod.z.string(), count })) }),
  events: import_zod.z.object({ rows: import_zod.z.array(import_zod.z.object({ name: import_zod.z.string(), count, users: count, lastSeen: time })) }),
  commands: import_zod.z.object({
    rows: import_zod.z.array(
      import_zod.z.object({ command: import_zod.z.string(), runs: count, errorRate: import_zod.z.number().nullable(), p95Ms: import_zod.z.number().nullable() })
    )
  }),
  command: import_zod.z.object({
    from: time,
    totals: import_zod.z.object({
      runs: count,
      ok: count,
      error: count,
      timeout: count,
      noResponse: count,
      deferRate: maybe,
      ephemeralRate: maybe,
      over3sRate: maybe,
      handlerP95Ms: maybe,
      firstSeen: time.nullable(),
      lastSeen: time.nullable()
    }),
    latencyHistogram: import_zod.z.array(count).nullable(),
    kinds: tallyRows,
    subcommands: tallyRows,
    options: tallyRows,
    optionValues: import_zod.z.array(import_zod.z.object({ option: import_zod.z.string(), value: import_zod.z.string(), runs: count })),
    memberTiers: tallyRows,
    installs: tallyRows,
    contexts: tallyRows,
    channelTypes: tallyRows,
    locales: tallyRows,
    topServers: import_zod.z.array(import_zod.z.object({ key: import_zod.z.string(), value: count })),
    components: import_zod.z.array(import_zod.z.object({ key: import_zod.z.string().nullable(), kind: import_zod.z.string(), value: count })),
    modals: import_zod.z.array(import_zod.z.object({ customId: import_zod.z.string(), shown: count, submitted: count }))
  }),
  server: import_zod.z.object({
    found: import_zod.z.boolean(),
    uniqueUsersThisPeriod: import_zod.z.number().nullable().optional(),
    profile: import_zod.z.object({
      sizeAtJoin: maybe,
      firstCommandAt: time.nullable(),
      lastCommandAt: time.nullable()
    }).optional(),
    events: later(
      import_zod.z.object({
        ts: time,
        kind: import_zod.z.enum(["join", "leave", "unavailable", "available"]),
        detectedAtStartup: import_zod.z.boolean()
      })
    ),
    missingPermissions: import_zod.z.string().regex(/^\d{1,25}$/).nullable().optional()
  }),
  overview: import_zod.z.object({
    app: import_zod.z.object({
      name: import_zod.z.string(),
      mode: import_zod.z.enum(["privacy", "audit"]),
      saltPeriod: import_zod.z.enum(["day", "week", "month"]),
      timezone: import_zod.z.string(),
      rawRetentionDays: import_zod.z.number()
    }).nullable(),
    appInfo: import_zod.z.object({
      ts: time,
      approxGuilds: maybe,
      approxUserInstalls: maybe,
      sessionStartRemaining: maybe,
      sessionStartTotal: maybe,
      nodeVersion: import_zod.z.string().nullable(),
      libVersion: import_zod.z.string().nullable(),
      sdkVersion: import_zod.z.string().nullable(),
      release: import_zod.z.string().nullable()
    }).nullable(),
    sdkInstances: import_zod.z.array(
      import_zod.z.object({
        instance: import_zod.z.string(),
        ts: time,
        shards: import_zod.z.array(import_zod.z.number()),
        queueDepth: count,
        dropped: import_zod.z.record(import_zod.z.string(), import_zod.z.number()),
        failedFlushes: count,
        internalErrors: import_zod.z.record(import_zod.z.string(), import_zod.z.number()),
        sdkVersion: import_zod.z.string().nullable()
      })
    ),
    servers: count,
    uniqueUsersThisPeriod: maybe,
    lastEventAt: time.nullable(),
    checklist: import_zod.z.object({
      receivingEvents: import_zod.z.boolean(),
      appInfoReceived: import_zod.z.boolean(),
      webhookEventsEnabled: import_zod.z.boolean(),
      requiredPermissionsSet: import_zod.z.boolean()
    })
  }),
  heatmap: import_zod.z.object({ cells: import_zod.z.array(import_zod.z.object({ weekday: import_zod.z.number(), hour: import_zod.z.number(), value: count })) }),
  growth: import_zod.z.object({
    daily: import_zod.z.array(
      import_zod.z.object({
        day: import_zod.z.string(),
        joins: count,
        leaves: count,
        joinsDetected: count.optional(),
        leavesDetected: count.optional()
      })
    ),
    sizeAtInstall: bucketRows,
    activation: import_zod.z.object({ joined: count.optional(), activated: count.optional(), rate: maybe }),
    installs: import_zod.z.object({ active: count, inactive: count }).nullable().optional(),
    cohorts: later(import_zod.z.object({ cohort: import_zod.z.string(), week: import_zod.z.number(), servers: count })),
    lifetimes: bucketRows,
    approximateGuilds: later(import_zod.z.object({ day: import_zod.z.string(), value: count })),
    serverCount: import_zod.z.object({ ours: count, discord: maybe, warn: import_zod.z.boolean() })
  }),
  installs: import_zod.z.object({
    daily: import_zod.z.array(import_zod.z.object({ day: import_zod.z.string(), userInstalls: count, userRemovals: count, serverInstalls: count })),
    scopes: import_zod.z.array(import_zod.z.object({ scope: import_zod.z.string(), installs: count })),
    webhookStatus: maybe
  }),
  audience: import_zod.z.object({
    daily: import_zod.z.array(import_zod.z.object({ day: import_zod.z.string(), users: count, newUsers: count })),
    weekly: later(import_zod.z.object({ week: import_zod.z.string(), users: count })),
    periods: later(import_zod.z.object({ period: import_zod.z.string(), users: count, final: import_zod.z.boolean() })),
    stickiness: maybe,
    splits: import_zod.z.record(import_zod.z.string(), tallyRows.optional())
  }),
  reliability: import_zod.z.object({
    from: import_zod.z.string(),
    totals: import_zod.z.object({
      runs: count,
      missedDeadlines: count,
      noResponse: count,
      errors: count,
      over3sRate: maybe,
      p50Ms: maybe,
      p95Ms: maybe,
      p99Ms: maybe
    }).nullable(),
    errorsByCode: import_zod.z.array(import_zod.z.object({ key: import_zod.z.string(), value: count })),
    routes: later(
      import_zod.z.object({
        method: import_zod.z.string(),
        route: import_zod.z.string(),
        calls: count,
        failures: count,
        retries: count,
        p95Ms: maybe
      })
    ),
    rateLimits: import_zod.z.array(import_zod.z.object({ scope: import_zod.z.string().nullable(), route: import_zod.z.string().nullable(), count })),
    invalidBudget: import_zod.z.object({ used: count, limit: count, share: import_zod.z.number() }).nullable().optional(),
    identify: import_zod.z.object({ remaining: maybe, total: maybe }).nullable().optional(),
    shards: import_zod.z.array(import_zod.z.object({ shard: import_zod.z.number(), ping: count, stale: import_zod.z.boolean() })),
    shardEvents: import_zod.z.array(import_zod.z.object({ ts: import_zod.z.string(), shard: import_zod.z.number(), state: import_zod.z.string(), closeCode: maybe }))
  }),
  gauge: import_zod.z.object({ points: import_zod.z.array(import_zod.z.object({ t: import_zod.z.string(), value: maybe, max: maybe })) }),
  bursts: import_zod.z.object({ rows: import_zod.z.array(import_zod.z.object({ minute: time, runs: count, median: count })) }),
  funnel: import_zod.z.object({ steps: import_zod.z.array(import_zod.z.object({ name: import_zod.z.string(), users: count, medianSeconds: maybe })) }),
  retention: import_zod.z.object({
    periods: import_zod.z.number(),
    cohorts: import_zod.z.array(import_zod.z.object({ cohort: import_zod.z.string(), size: count, retained: import_zod.z.array(count) }))
  })
};
const takesWhatIsSent = {
  top: true,
  series: true,
  eventProps: true,
  events: true,
  commands: true,
  command: true,
  server: true,
  overview: true,
  heatmap: true,
  growth: true,
  installs: true,
  audience: true,
  reliability: true,
  gauge: true,
  bursts: true,
  funnel: true,
  retention: true
};
void takesWhatIsSent;
const metaAnswer = import_zod.z.object({
  rawRetentionDays: import_zod.z.number(),
  mode: import_zod.z.string(),
  auditKeyConfigured: import_zod.z.boolean().default(false),
  discordLogin: import_zod.z.boolean().default(false)
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  COLLECTOR_ANSWERS,
  metaAnswer
});
//# sourceMappingURL=shardlensAnswers.util.js.map