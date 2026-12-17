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
var env_exports = {};
__export(env_exports, {
  ENV_KEYS: () => ENV_KEYS,
  EnvError: () => EnvError,
  envFile: () => envFile,
  loadEnv: () => loadEnv,
  resetEnv: () => resetEnv
});
module.exports = __toCommonJS(env_exports);
var import_node_fs = require("node:fs");
var import_node_path = require("node:path");
var import_dotenv = require("dotenv");
var import_zod = require("zod");
var import_shared = require("@testify/shared");
const id = import_zod.z.string().regex(/^\d{17,20}$/, "should be a Discord ID (17-20 digits)");
const flag = import_zod.z.enum(["true", "false"]).transform((value) => value === "true");
const fields = import_zod.z.object({
  // Required.
  DISCORD_TOKEN: import_zod.z.string().min(1, "is required \u2014 copy it from the Developer Portal"),
  DISCORD_CLIENT_ID: id,
  DISCORD_OWNER_IDS: import_zod.z.string().transform(
    (value) => value.split(",").map((part) => part.trim()).filter(Boolean)
  ).pipe(import_zod.z.array(id).min(1, "needs at least one Discord user ID")),
  MONGODB_URI: import_zod.z.string().min(1, "is required \u2014 a MongoDB connection string"),
  // Optional.
  NODE_ENV: import_zod.z.enum(["development", "production", "test"]).default("production"),
  LOG_LEVEL: import_zod.z.enum(["trace", "debug", "info", "warn", "error", "fatal"]).default("info"),
  DISCORD_DEV_GUILD_ID: id.optional(),
  CHANNEL_ERROR_LOG: id.optional(),
  CHANNEL_GUILD_LOG: id.optional(),
  CHANNEL_DM_LOG: id.optional(),
  CHANNEL_SLASH_COMMAND_LOG: id.optional(),
  CHANNEL_PREFIX_COMMAND_LOG: id.optional(),
  CHANNEL_BUG_REPORT_LOG: id.optional(),
  CHANNEL_SUGGESTION_LOG: id.optional(),
  CHANNEL_EVAL_LOG: id.optional(),
  // Features this bot runs without, such as `music,casino`. Blank runs every one.
  DISABLED_FEATURES: import_zod.z.string().transform(
    (value) => value.split(",").map((part) => part.trim().toLowerCase()).filter(Boolean)
  ).superRefine((names, ctx) => {
    const unknown = names.filter((name) => !(0, import_shared.isBotFeature)(name));
    if (unknown.length > 0) {
      ctx.addIssue({
        code: "custom",
        message: `names ${unknown.join(", ")}, which this bot does not have. The features are: ${import_shared.BOT_FEATURE_KEYS.join(", ")}`
      });
    }
  }).transform((names) => names.filter(import_shared.isBotFeature)).default([]),
  // The website: a landing page, the docs and the source browser. On by default, and needs no other setting.
  SITE_ENABLED: flag.default(true),
  SITE_GITHUB_TOKEN: import_zod.z.string().min(1).optional(),
  // Dashboard. Off by default, so a bot-only install needs none of these. The website shares its port and address.
  DASHBOARD_ENABLED: flag.default(false),
  DISCORD_CLIENT_SECRET: import_zod.z.string().min(1).optional(),
  DASHBOARD_BASE_URL: import_zod.z.url().optional(),
  DASHBOARD_SESSION_SECRET: import_zod.z.string().min(32, "needs at least 32 characters").optional(),
  DASHBOARD_PORT: import_zod.z.coerce.number().int().min(1).max(65535).default(3e3),
  DASHBOARD_BIND: import_zod.z.string().min(1).default("127.0.0.1"),
  DASHBOARD_TRUST_PROXY: flag.default(false),
  DASHBOARD_SESSION_TTL_DAYS: import_zod.z.coerce.number().int().min(1).max(90).default(7),
  // Music. Both are paths to binaries the bot spawns; blank means "look on PATH".
  MUSIC_YTDLP_PATH: import_zod.z.string().min(1).optional(),
  MUSIC_FFMPEG_PATH: import_zod.z.string().min(1).optional(),
  // Support assistant. Without a key it answers by search alone and never contacts anybody.
  SUPPORT_AI_API_KEY: import_zod.z.string().min(1).optional(),
  SUPPORT_AI_MODEL: import_zod.z.string().min(1).default("claude-opus-5"),
  // Shardlens: analytics for the bot's owner, in a collector inside the bot on its MongoDB or one they run elsewhere.
  // Off while all are blank, and never a reason not to start: the SDK and the bot check them and warn.
  SHARDLENS_URL: import_zod.z.string().optional(),
  SHARDLENS_INGEST_KEY: import_zod.z.string().optional(),
  // Read-only, for the owner console's analytics. Held by the bot and never sent to a browser.
  SHARDLENS_READ_KEY: import_zod.z.string().optional(),
  // Reads who ran what, from a collector in audit mode, for the owner console alone.
  SHARDLENS_ACTIVITY_KEY: import_zod.z.string().optional(),
  // `true` runs the collector inside the bot on MONGODB_URI, in place of the four above. Read by the bot, which warns
  // on anything else.
  SHARDLENS_MONGODB: import_zod.z.string().optional(),
  SHARDLENS_PORT: import_zod.z.string().optional(),
  // 32 random bytes in base64, for who ran what from the collector inside the bot.
  SHARDLENS_AUDIT_KEY: import_zod.z.string().optional(),
  // Where `testify.config.json` is, when it is not beside `.env`. Only docker-compose.yml sets it.
  TESTIFY_CONFIG: import_zod.z.string().min(1).optional(),
  // The same settings as the file, as its JSON text, for a host with nowhere to put a file. Read instead of any file.
  TESTIFY_CONFIG_JSON: import_zod.z.string().min(1).optional()
});
const ENV_KEYS = Object.keys(fields.shape);
const schema = fields.superRefine((env, ctx) => {
  if (!env.DASHBOARD_ENABLED) return;
  for (const key of ["DISCORD_CLIENT_SECRET", "DASHBOARD_BASE_URL", "DASHBOARD_SESSION_SECRET"]) {
    if (env[key] === void 0) {
      ctx.addIssue({ code: "custom", path: [key], message: "is required when DASHBOARD_ENABLED is true" });
    }
  }
});
function withoutBlanks(source) {
  return Object.fromEntries(
    Object.entries(source).filter((entry) => (entry[1] ?? "").trim() !== "")
  );
}
function envFile(name = process.env.NODE_ENV === "development" ? ".env.development" : ".env") {
  const path = (0, import_node_path.resolve)(process.cwd(), name);
  return { name, path, exists: (0, import_node_fs.existsSync)(path) };
}
class EnvError extends Error {
  file;
  problems;
  constructor(file, problems) {
    const lines = problems.map((problem) => `  ${problem.key} ${problem.message}`).join("\n");
    super(`Your ${file.name} file needs attention:

${lines}

Run \`npm run setup\` to build one.`);
    this.name = "EnvError";
    this.file = file;
    this.problems = problems;
  }
}
let cached;
function loadEnv() {
  if (cached) return cached;
  const file = envFile();
  if (process.env.JEST_WORKER_ID === void 0 && file.exists) (0, import_dotenv.config)({ path: file.path, quiet: true });
  const source = withoutBlanks(process.env);
  const result = schema.safeParse(source);
  if (!result.success) {
    const problems = result.error.issues.map((issue) => {
      const key = issue.path.join(".");
      const missing = !(key in source);
      return { key, missing, message: missing && issue.code !== "custom" ? "is not set" : issue.message };
    });
    throw new EnvError(file, problems);
  }
  cached = Object.freeze(result.data);
  return cached;
}
function resetEnv() {
  cached = void 0;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ENV_KEYS,
  EnvError,
  envFile,
  loadEnv,
  resetEnv
});
//# sourceMappingURL=env.js.map