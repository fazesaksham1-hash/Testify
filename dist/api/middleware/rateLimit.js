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
var rateLimit_exports = {};
__export(rateLimit_exports, {
  RateLimiter: () => RateLimiter,
  addressBucket: () => addressBucket,
  callerKeys: () => callerKeys,
  clientAddress: () => clientAddress,
  rateLimit: () => rateLimit
});
module.exports = __toCommonJS(rateLimit_exports);
var import_node_crypto = require("node:crypto");
var import_node_net = require("node:net");
var import_conninfo = require("@hono/node-server/conninfo");
var import_factory = require("hono/factory");
var import_cookies = require("../cookies.js");
var import_errors = require("../errors.js");
class RateLimiter {
  windows = /* @__PURE__ */ new Map();
  limit;
  windowMs;
  /** Without a bound, a flood of one-off keys is a memory leak with a rate limiter's name on it. */
  maxKeys;
  constructor(options) {
    this.limit = options.limit;
    this.windowMs = options.windowMs;
    this.maxKeys = options.maxKeys ?? 1e4;
  }
  check(key, now = Date.now()) {
    const existing = this.windows.get(key);
    if (existing === void 0 || existing.resetAt <= now) {
      if (this.windows.size >= this.maxKeys) this.sweep(now);
      this.windows.set(key, { count: 1, resetAt: now + this.windowMs });
      return { allowed: true, retryAfterMs: 0 };
    }
    existing.count += 1;
    if (existing.count <= this.limit) return { allowed: true, retryAfterMs: 0 };
    return { allowed: false, retryAfterMs: existing.resetAt - now };
  }
  sweep(now = Date.now()) {
    for (const [key, window] of this.windows) {
      if (window.resetAt <= now) this.windows.delete(key);
    }
    if (this.windows.size >= this.maxKeys) {
      const oldest = [...this.windows.entries()].sort((a, b) => a[1].resetAt - b[1].resetAt);
      for (const [key] of oldest.slice(0, Math.ceil(this.maxKeys / 4))) this.windows.delete(key);
    }
  }
  get size() {
    return this.windows.size;
  }
}
function callerKeys(context, trustProxy) {
  const keys = [`i:${addressBucket(clientAddress(context, trustProxy))}`];
  const session = (0, import_cookies.readAnyCookie)(context, import_cookies.SESSION_COOKIE);
  if (session !== null && session !== "") keys.push(`s:${(0, import_node_crypto.createHash)("sha256").update(session).digest("base64url")}`);
  return keys;
}
function addressBucket(address) {
  const plain = address.split("%")[0] ?? address;
  if (!(0, import_node_net.isIPv6)(plain)) return address;
  const mapped = /^::ffff:(.+)$/i.exec(plain)?.[1];
  if (mapped !== void 0 && (0, import_node_net.isIPv4)(mapped)) return mapped;
  const [head = "", tail] = plain.split("::");
  const lead = head === "" ? [] : head.split(":");
  const rest = tail === void 0 || tail === "" ? [] : tail.split(":");
  const restGroups = rest.length + ((0, import_node_net.isIPv4)(rest.at(-1) ?? "") ? 1 : 0);
  const groups = [...lead, ...Array(Math.max(0, 8 - lead.length - restGroups)).fill("0"), ...rest];
  return `${groups.slice(0, 4).map((group) => Number.parseInt(group, 16).toString(16)).join(":")}::/64`;
}
function clientAddress(context, trustProxy) {
  if (trustProxy) {
    const nearest = context.req.header("x-forwarded-for")?.split(",").at(-1)?.trim();
    if (nearest !== void 0 && nearest !== "") return nearest;
  }
  try {
    return (0, import_conninfo.getConnInfo)(context).remote.address ?? "unknown";
  } catch {
    return "unknown";
  }
}
function rateLimit(limiters, options) {
  return (0, import_factory.createMiddleware)(async (context, next) => {
    const [address, ...rest] = callerKeys(context, options.trustProxy);
    const results = [
      limiters.perAddress.check(`${options.name}:${address ?? "unknown"}`),
      ...rest.map((key) => limiters.perCaller.check(`${options.name}:${key}`))
    ];
    const refused = results.filter((result) => !result.allowed);
    if (refused.length > 0) {
      throw (0, import_errors.tooManyRequests)(Math.max(1, Math.ceil(Math.max(...refused.map((one) => one.retryAfterMs)) / 1e3)));
    }
    await next();
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  RateLimiter,
  addressBucket,
  callerKeys,
  clientAddress,
  rateLimit
});
//# sourceMappingURL=rateLimit.js.map