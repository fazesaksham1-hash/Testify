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
var supportGuard_util_exports = {};
__export(supportGuard_util_exports, {
  findLeak: () => findLeak,
  secretsOf: () => secretsOf
});
module.exports = __toCommonJS(supportGuard_util_exports);
var import_env = require("../../config/env.js");
const MIN_SECRET_LENGTH = 8;
function secretsOf(env) {
  const values = [
    env.DISCORD_TOKEN,
    env.DISCORD_CLIENT_SECRET,
    env.DASHBOARD_SESSION_SECRET,
    env.MONGODB_URI,
    env.SUPPORT_AI_API_KEY,
    env.SITE_GITHUB_TOKEN,
    env.SHARDLENS_INGEST_KEY,
    env.SHARDLENS_READ_KEY,
    env.SHARDLENS_ACTIVITY_KEY,
    ...credentialsIn(env.MONGODB_URI)
  ];
  return values.filter((value) => value !== void 0 && value.length >= MIN_SECRET_LENGTH);
}
function credentialsIn(uri) {
  try {
    const { username, password } = new URL(uri);
    return [decodeURIComponent(username), decodeURIComponent(password)];
  } catch {
    return [];
  }
}
const ENV_NAME = new RegExp(`\\b(?:${import_env.ENV_KEYS.join("|")})\\b`);
const RULES = [
  { name: "discord-token", pattern: /[\w-]{23,28}\.[\w-]{6,7}\.[\w-]{27,}/ },
  { name: "credentials-in-url", pattern: /\b[a-z][a-z\d+.-]*:\/\/[^\s/@:]+:[^\s/@]+@/i },
  {
    name: "api-key",
    pattern: /\b(?:sk-(?:ant-)?[\w-]{16,}|gh[opsu]_\w{20,}|github_pat_\w{20,}|AKIA[\dA-Z]{16}|slk_[a-z]+_[\w-]{20,})/
  },
  { name: "private-key", pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { name: "email", pattern: /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/ },
  { name: "discord-id", pattern: /\b\d{17,20}\b/ },
  { name: "ip-address", pattern: /\b(?:\d{1,3}\.){3}\d{1,3}\b/ },
  { name: "env-name", pattern: ENV_NAME },
  { name: "env-file", pattern: /(?:^|[\s(`'"])\.env\b/ },
  { name: "file-path", pattern: /(?:\/home\/|\/root\/|\/Users\/|\/etc\/|[A-Za-z]:\\)/ }
];
function findLeak(text, secrets) {
  if (secrets.some((secret) => text.includes(secret))) return "secret";
  return RULES.find((rule) => rule.pattern.test(text))?.name ?? null;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  findLeak,
  secretsOf
});
//# sourceMappingURL=supportGuard.util.js.map