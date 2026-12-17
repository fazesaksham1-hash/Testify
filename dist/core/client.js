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
var client_exports = {};
__export(client_exports, {
  TestifyClient: () => TestifyClient,
  TimerRegistry: () => TimerRegistry,
  settingsTarget: () => settingsTarget
});
module.exports = __toCommonJS(client_exports);
var import_discord = require("discord.js");
var import_brand = require("./brand.js");
var import_resilience = require("./resilience.js");
var import_shared = require("@testify/shared");
const intents = [
  import_discord.GatewayIntentBits.Guilds,
  import_discord.GatewayIntentBits.GuildMembers,
  import_discord.GatewayIntentBits.GuildModeration,
  import_discord.GatewayIntentBits.GuildExpressions,
  import_discord.GatewayIntentBits.GuildInvites,
  import_discord.GatewayIntentBits.GuildVoiceStates,
  import_discord.GatewayIntentBits.GuildMessages,
  import_discord.GatewayIntentBits.GuildMessageReactions,
  import_discord.GatewayIntentBits.DirectMessages,
  import_discord.GatewayIntentBits.MessageContent,
  import_discord.GatewayIntentBits.AutoModerationConfiguration
];
const partials = [import_discord.Partials.User, import_discord.Partials.Channel, import_discord.Partials.GuildMember, import_discord.Partials.Message, import_discord.Partials.Reaction];
function settingsTarget(env) {
  const own = env.SHARDLENS_MONGODB === "true";
  return {
    url: own ? void 0 : env.SHARDLENS_URL,
    ingestKey: own ? void 0 : env.SHARDLENS_INGEST_KEY,
    readKey: own ? void 0 : env.SHARDLENS_READ_KEY,
    activityKey: own ? void 0 : env.SHARDLENS_ACTIVITY_KEY,
    inBot: null
  };
}
class TestifyClient extends import_discord.Client {
  commands = new import_discord.Collection();
  aliases = new import_discord.Collection();
  buttons = new import_discord.Collection();
  contextMenus = new import_discord.Collection();
  messageHandlers = [];
  loaded = {
    commands: 0,
    buttons: 0,
    menus: 0,
    events: 0,
    messageHandlers: 0
  };
  env;
  /** `DISABLED_FEATURES` and everything that needs one of them; nothing an off feature owns is loaded. */
  featuresOff;
  logger;
  timers;
  startedAt = Date.now();
  /** The username read over REST while the gateway is still connecting, so the bot is named from the start. */
  restName;
  /** The dashboard listener once `startApi()` opens one; typed structurally because `src/api` imports this file. */
  api = null;
  /** Shardlens once `startShardlens()` attaches it, which it does only when its settings are set. */
  shardlens = null;
  /** The settings, until `startShardlens()` starts a collector inside the bot and points this at it. */
  lensTarget;
  /**
   * True while the owner has paused the bot: commands are refused, message handlers skipped and the bot shown
   * invisible. A flag rather than `destroy()`, which nulls the token.
   */
  paused = false;
  pausedAt = null;
  constructor(env, logger) {
    super({
      intents,
      partials,
      shards: "auto",
      failIfNotExists: false,
      allowedMentions: { parse: ["users"], repliedUser: true }
    });
    this.env = env;
    this.featuresOff = (0, import_shared.switchedOff)(env.DISABLED_FEATURES).off;
    this.logger = logger;
    this.timers = new TimerRegistry(logger);
    this.lensTarget = settingsTarget(env);
    (0, import_brand.nameBot)(() => this.user?.username ?? this.restName);
  }
  isOwner(userId) {
    return typeof userId === "string" && /^\d{17,20}$/.test(userId) && this.env.DISCORD_OWNER_IDS.includes(userId);
  }
}
class TimerRegistry {
  handles = /* @__PURE__ */ new Map();
  running = /* @__PURE__ */ new Set();
  throttle = new import_resilience.ErrorThrottle();
  logger;
  constructor(logger) {
    this.logger = logger;
  }
  /** Repeats forever. */
  every(name, ms, task) {
    this.stop(name);
    this.handles.set(
      name,
      setInterval(() => {
        if (this.running.has(name)) return;
        this.running.add(name);
        void this.run(name, task).finally(() => this.running.delete(name));
      }, ms)
    );
  }
  /** Runs once, then forgets itself. */
  after(name, ms, task) {
    this.stop(name);
    this.handles.set(
      name,
      setTimeout(() => {
        this.handles.delete(name);
        void this.run(name, task);
      }, ms)
    );
  }
  stop(name) {
    const handle = this.handles.get(name);
    if (handle === void 0) return;
    clearTimeout(handle);
    clearInterval(handle);
    this.handles.delete(name);
  }
  stopAll() {
    for (const name of [...this.handles.keys()]) this.stop(name);
  }
  get size() {
    return this.handles.size;
  }
  names() {
    return [...this.handles.keys()];
  }
  /** A task that throws must never take the process down with it, and must never fail in silence either. */
  async run(name, task) {
    try {
      await task();
    } catch (error) {
      if (this.logger !== void 0) {
        (0, import_resilience.reportSurvivable)(this.logger, this.throttle, `JOB_${name.toUpperCase()}`, error);
      }
    }
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  TestifyClient,
  TimerRegistry,
  settingsTarget
});
//# sourceMappingURL=client.js.map