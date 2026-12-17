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
var shardlens_util_exports = {};
__export(shardlens_util_exports, {
  LENS_EVENTS: () => LENS_EVENTS,
  choiceOptions: () => choiceOptions,
  measured: () => measured,
  ownHandler: () => ownHandler,
  ownHandlerName: () => ownHandlerName,
  recordAction: () => recordAction,
  recordEvent: () => recordEvent,
  recordMusicProblem: () => recordMusicProblem,
  recordPrefixRun: () => recordPrefixRun,
  recordRefusal: () => recordRefusal,
  recordScreenView: () => recordScreenView,
  sendShardlensNow: () => sendShardlensNow,
  serverKey: () => serverKey,
  shardlensLine: () => shardlensLine,
  shardlensStatus: () => shardlensStatus,
  spoolDir: () => spoolDir,
  startShardlens: () => startShardlens
});
module.exports = __toCommonJS(shardlens_util_exports);
var import_node_crypto = require("node:crypto");
var import_node_os = require("node:os");
var import_node_path = require("node:path");
var import_discordjs = require("@shardlens/discordjs");
var import_discord = require("discord.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_analyticsOptOutRepository = require("../../database/repositories/analyticsOptOutRepository.js");
var import_mongoCollector = require("./mongoCollector.util.js");
var import_runtime = require("./runtime.util.js");
var import_shardlensReader = require("./shardlensReader.util.js");
const LENS_EVENTS = {
  screen: "dashboard_screen",
  server: "dashboard_server",
  musicPlayed: "music_played",
  musicSkipped: "music_skipped",
  musicRefused: "music_refused",
  supportAnswered: "support_answered",
  supportRefused: "support_refused",
  commandRefused: "command_refused",
  dashboardChange: "dashboard_change"
};
const context = (guildId) => guildId === null || guildId === void 0 ? void 0 : { guildId };
function recordEvent(client, name, props, guildId) {
  const event = name;
  const values = props;
  client.shardlens?.track(event, values, context(guildId));
}
function recordAction(client, action, guildId) {
  client.shardlens?.track(action, {}, context(guildId));
}
function recordRefusal(client, command, reason, surface, guildId) {
  recordEvent(client, LENS_EVENTS.commandRefused, { command, reason, surface }, guildId);
}
const musicCause = (source, reason) => `${source}/${reason}`;
function recordMusicProblem(client, event, source, reason, guildId) {
  recordEvent(client, event, { source, cause: musicCause(source, reason) }, guildId);
}
function ownHandler(client, customId) {
  if (customId === null) return null;
  const [id = "", action = ""] = customId.split(":");
  return client.buttons.has(id) ? { id, action } : null;
}
function ownHandlerName(client, customId) {
  const handler = ownHandler(client, customId);
  if (handler === null) return null;
  return handler.action === "" ? handler.id : `${handler.id}:${handler.action}`;
}
const serverKey = (guildId) => `in_${guildId}`;
const watches = /* @__PURE__ */ new WeakMap();
const IN_PROCESS = { endpoint: "http://localhost", apiKey: "slk_ingest_in_process" };
function said(message, inBot) {
  const line = message.replace(/^Shardlens:\s*/, "");
  return `[SHARDLENS] ${inBot ? line.replace(`the collector at ${IN_PROCESS.endpoint}`, "MongoDB") : line}`;
}
function choiceOptions(commands) {
  const fixed = /* @__PURE__ */ new Map();
  for (const command of commands) {
    for (const option of [...command.options ?? [], ...(0, import_command.subcommandsOf)(command).flatMap((sub) => sub.options ?? [])]) {
      const listed = (option.choices?.length ?? 0) > 0 && option.unlogged !== true;
      fixed.set(option.name, (fixed.get(option.name) ?? true) && listed);
    }
  }
  return [...fixed].flatMap(([name, listed]) => listed ? [name] : []).sort();
}
function spoolDir(...collector) {
  const id = (0, import_node_crypto.createHash)("sha256").update(collector.join("\n")).digest("hex").slice(0, 16);
  return (0, import_node_path.join)((0, import_node_os.tmpdir)(), `testify-shardlens-${id}`);
}
function spoolFor(client, target) {
  return target.inBot === null ? spoolDir(target.url ?? "", target.ingestKey ?? "") : spoolDir("mongodb", client.env.MONGODB_URI, client.env.DISCORD_CLIENT_ID);
}
function inBotAsked(client) {
  const value = client.env.SHARDLENS_MONGODB;
  if (value !== void 0 && value !== "true" && value !== "false") {
    client.logger.warn("[SHARDLENS] SHARDLENS_MONGODB should be true or false, so it is read as false.");
  }
  return value === "true";
}
async function startShardlens(client) {
  const env = client.env;
  const inBot = inBotAsked(client);
  if (!inBot && env.SHARDLENS_URL === void 0 && env.SHARDLENS_INGEST_KEY === void 0) return null;
  let optedOut;
  try {
    optedOut = await (0, import_analyticsOptOutRepository.readOptOuts)();
  } catch (error) {
    client.logger.warn(
      { err: (0, import_errors.toError)(error) },
      "[SHARDLENS] The opt-outs could not be read, so analytics stay off until the next start rather than count somebody who asked not to be."
    );
    return null;
  }
  if (inBot) {
    if (env.SHARDLENS_URL !== void 0 || env.SHARDLENS_INGEST_KEY !== void 0) {
      client.logger.warn("[SHARDLENS] SHARDLENS_MONGODB is on, so SHARDLENS_URL and its keys are not used.");
    }
    const own = await (0, import_mongoCollector.startInBotCollector)(client);
    if (own === null) return null;
    client.lensTarget = own;
  }
  const target = client.lensTarget;
  const sending = target.inBot === null ? { endpoint: target.url, apiKey: target.ingestKey } : { ...IN_PROCESS, fetch: target.inBot.send };
  const choices = choiceOptions(client.commands.values());
  const lens = (0, import_discordjs.createShardlens)(client, {
    ...sending,
    captureOptionValues: choices,
    // A user's mistake, which the bot explains, is a run rather than a failure, so failures are bugs.
    isExpectedError: (error) => error instanceof import_errors.UserFacingError,
    // Kept hashed and without who ran them, so a long outage or a restart costs no figures.
    spool: { dir: spoolFor(client, target) },
    release: (0, import_runtime.botVersion)(),
    environment: env.NODE_ENV,
    // One server every two seconds, so member counts stay current rather than being read only at start-up.
    refreshGuildCounts: true,
    // Who ran each command is sent only once the collector is in audit mode too; until then it is hashed.
    mode: "audit",
    auditIncludeProfile: true,
    optedOut,
    logger: {
      debug: (message) => client.logger.debug(said(message, target.inBot !== null)),
      info: (message) => client.logger.info(said(message, target.inBot !== null)),
      warn: (message) => client.logger.warn(said(message, target.inBot !== null))
    }
  });
  const watch = {
    run: lens.wrap((_, work) => work()),
    lastProblem: null,
    choices: new Set(choices)
  };
  lens.on("error", (name) => {
    watch.lastProblem = { name, at: Date.now() };
  });
  watches.set(lens, watch);
  client.shardlens = lens;
  return lens;
}
function shardlensLine(target) {
  const origin = (0, import_shardlensReader.collectorOrigin)(target.url);
  if (target.inBot !== null)
    return `Shardlens, on the bot's MongoDB${origin === null ? "" : ` \xB7 dashboard at ${origin}`}`;
  return origin === null ? "Shardlens" : `Shardlens, sending to ${origin}`;
}
async function measured(client, interaction, work) {
  const watch = client.shardlens === null ? void 0 : watches.get(client.shardlens);
  if (watch === void 0 || !(interaction instanceof import_discord.BaseInteraction)) return work();
  await watch.run(interaction, work);
}
function recordPrefixRun(client, message, run) {
  const lens = client.shardlens;
  if (lens === null) return;
  const choices = watches.get(lens)?.choices ?? /* @__PURE__ */ new Set();
  const options = run.options.map((option) => option.name);
  const optionValues = Object.fromEntries(
    run.options.flatMap(
      (option) => option.value !== null && choices.has(option.name) ? [[option.name, option.value]] : []
    )
  );
  lens.trackMessageCommand(message, {
    command: run.command,
    ...run.subcommand === null ? {} : { sub: run.subcommand },
    ...options.length === 0 ? {} : { options },
    ...Object.keys(optionValues).length === 0 ? {} : { optionValues },
    durationMs: run.durationMs,
    // The SDK judges an error itself, and one the bot throws on purpose is not a failure.
    ...run.error === void 0 ? { failed: !run.ok } : { error: run.error }
  });
}
function recordScreenView(client, route, managedGuildId) {
  const lens = client.shardlens;
  if (lens === null) return;
  lens.track(LENS_EVENTS.screen, { route });
  if (managedGuildId !== null) {
    lens.track(LENS_EVENTS.server, { server: managedGuildId, [serverKey(managedGuildId)]: route });
  }
}
const stateOf = (lens) => lens.stats().ready ? "sending" : "waiting";
function shardlensStatus(client) {
  const lens = client.shardlens;
  const collector = (0, import_shardlensReader.collectorOrigin)(client.lensTarget.url);
  const inBot = client.lensTarget.inBot !== null;
  if (lens === null) {
    return {
      state: "off",
      collector,
      inBot,
      mode: null,
      queued: 0,
      waitingForResponse: 0,
      dropped: 0,
      failedSends: 0,
      lastProblem: null
    };
  }
  const stats = lens.stats();
  const problem = watches.get(lens)?.lastProblem ?? null;
  return {
    state: stateOf(lens),
    collector,
    inBot,
    mode: stats.mode ?? null,
    queued: stats.queueDepth + stats.pendingSalt,
    waitingForResponse: stats.pendingInteractions,
    dropped: Object.values(stats.dropped).reduce((sum, count) => sum + count, 0),
    failedSends: stats.failedFlushes,
    lastProblem: problem === null ? null : { name: problem.name, at: new Date(problem.at).toISOString() }
  };
}
async function sendShardlensNow(client) {
  const lens = client.shardlens;
  if (lens === null) return null;
  const watch = watches.get(lens);
  const startedAt = Date.now();
  await lens.client.idle();
  const before = lens.stats();
  await lens.flush();
  const after = lens.stats();
  const recent = watch?.lastProblem ?? null;
  const problem = recent !== null && recent.at >= startedAt ? recent.name : after.failedFlushes > before.failedFlushes ? "send" : null;
  return {
    sent: problem === null ? Math.max(0, before.queueDepth - after.queueDepth) : 0,
    problem,
    status: shardlensStatus(client)
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  LENS_EVENTS,
  choiceOptions,
  measured,
  ownHandler,
  ownHandlerName,
  recordAction,
  recordEvent,
  recordMusicProblem,
  recordPrefixRun,
  recordRefusal,
  recordScreenView,
  sendShardlensNow,
  serverKey,
  shardlensLine,
  shardlensStatus,
  spoolDir,
  startShardlens
});
//# sourceMappingURL=shardlens.util.js.map