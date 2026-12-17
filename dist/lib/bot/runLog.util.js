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
var runLog_util_exports = {};
__export(runLog_util_exports, {
  readRuns: () => readRuns,
  readTopRunners: () => readTopRunners
});
module.exports = __toCommonJS(runLog_util_exports);
var import_zod = require("zod");
var import_shardlens = require("./shardlens.util.js");
var import_shardlensReader = require("./shardlensReader.util.js");
var import_shared = require("@testify/shared");
const SNOWFLAKE = /^\d{17,20}$/;
const AVATAR_HASH = /^(a_)?[0-9a-f]{32}$/;
const MAX_TEXT = 100;
const text = import_zod.z.string().nullable().transform((value) => value === null ? null : value.slice(0, MAX_TEXT));
const runRow = import_zod.z.object({
  interactionId: import_zod.z.string().max(64),
  ts: import_zod.z.string().max(40).refine((value) => !Number.isNaN(Date.parse(value))),
  guildId: import_zod.z.string().nullable(),
  guildName: text,
  kind: import_zod.z.string().max(32),
  command: text,
  sub: text,
  customId: text,
  outcome: import_zod.z.enum(import_shared.RUN_OUTCOMES),
  ackMs: import_zod.z.number().nullable(),
  userId: import_zod.z.string().nullable(),
  username: text,
  avatar: import_zod.z.string().nullable()
});
const runsAnswer = import_zod.z.object({ rows: import_zod.z.array(runRow), nextBefore: import_zod.z.string().nullable() });
const topAnswer = import_zod.z.object({
  window: import_zod.z.enum(["24h", "7d"]),
  rows: import_zod.z.array(import_zod.z.object({ userId: import_zod.z.string().nullable(), runs: import_zod.z.number() }))
});
const takesWhatIsSent = [true, true];
void takesWhatIsSent;
const idOrNull = (value) => value !== null && SNOWFLAKE.test(value) ? value : null;
function avatarUrl(userId, hash) {
  if (userId === null || hash === null || !AVATAR_HASH.test(hash)) return null;
  return `https://cdn.discordapp.com/avatars/${userId}/${hash}.webp?size=64`;
}
function rowOf(client, row) {
  const guildId = idOrNull(row.guildId);
  const userId = idOrNull(row.userId);
  const known = userId === null ? void 0 : client.users.cache.get(userId);
  return {
    id: row.interactionId,
    at: row.ts,
    guildId,
    guildName: row.guildName ?? (guildId === null ? null : client.guilds.cache.get(guildId)?.name ?? null),
    kind: row.kind,
    command: row.command,
    sub: row.sub,
    handler: (0, import_shardlens.ownHandlerName)(client, row.customId),
    outcome: row.outcome,
    answerMs: row.ackMs,
    userId,
    username: row.username ?? known?.username ?? null,
    avatarUrl: avatarUrl(userId, row.avatar) ?? known?.displayAvatarURL({ size: 64 }) ?? null
  };
}
async function readRuns(client, body, now = Date.now()) {
  const reader = (0, import_shardlensReader.readerFor)(client);
  const page = await reader.activityLog(
    {
      from: (0, import_shardlensReader.rangeOf)(body.days, now).from,
      limit: import_shared.RUN_LIMITS.perPage,
      ...body.before === void 0 ? {} : { before: body.before },
      ...body.guildId === void 0 ? {} : { guild: body.guildId },
      ...body.command === void 0 ? {} : { command: body.command },
      ...body.userId === void 0 ? {} : { user: body.userId },
      ...body.outcome === void 0 ? {} : { outcome: body.outcome }
    },
    runsAnswer
  );
  return {
    rows: page.rows.map((row) => rowOf(client, row)),
    next: page.nextBefore,
    collector: reader.collector ?? ""
  };
}
async function readTopRunners(client, window) {
  const answer = await (0, import_shardlensReader.readerFor)(client).topUsers(window, topAnswer);
  return {
    window: answer.window,
    rows: answer.rows.map((row) => {
      const userId = idOrNull(row.userId);
      const known = userId === null ? void 0 : client.users.cache.get(userId);
      return {
        userId,
        username: known?.username ?? null,
        avatarUrl: known?.displayAvatarURL({ size: 64 }) ?? null,
        runs: row.runs
      };
    })
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  readRuns,
  readTopRunners
});
//# sourceMappingURL=runLog.util.js.map