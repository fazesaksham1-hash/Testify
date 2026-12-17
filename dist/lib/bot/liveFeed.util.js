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
var liveFeed_util_exports = {};
__export(liveFeed_util_exports, {
  LiveFeed: () => LiveFeed,
  closeLiveFeed: () => closeLiveFeed,
  liveFeedFor: () => liveFeedFor
});
module.exports = __toCommonJS(liveFeed_util_exports);
var import_client = require("@shardlens/client");
var import_zod = require("zod");
var import_constants = require("../../config/constants.js");
var import_shardlensReader = require("./shardlensReader.util.js");
const IDLE_MS = 30 * import_constants.SECOND_MS;
const RETRY_MS = 5 * import_constants.SECOND_MS;
const liveUpdate = import_zod.z.object({
  ts: import_zod.z.string(),
  perMinute: import_zod.z.number(),
  errors15m: import_zod.z.number(),
  perSecond: import_zod.z.array(import_zod.z.number()).max(60),
  p95Ms5m: import_zod.z.number().nullable(),
  shards: import_zod.z.array(import_zod.z.object({ shard: import_zod.z.number(), ping: import_zod.z.number(), fresh: import_zod.z.boolean() })).max(1e3),
  servers: import_zod.z.number()
});
const takesWhatIsSent = true;
void takesWhatIsSent;
function numbersOf(update) {
  return {
    at: update.ts,
    perMinute: update.perMinute,
    failed15m: update.errors15m,
    perSecond: update.perSecond,
    slowMs: update.p95Ms5m === null ? null : Math.round(update.p95Ms5m),
    shards: update.shards.map((row) => ({ shard: row.shard, pingMs: Math.round(row.ping), fresh: row.fresh })),
    servers: update.servers
  };
}
class LiveFeed {
  #reader;
  #now;
  #numbers = null;
  #problem = null;
  #open = null;
  #askedAt = 0;
  #retryAt = 0;
  constructor(reader, now = Date.now) {
    this.#reader = reader;
    this.#now = now;
  }
  /** The latest numbers; asking is what keeps the stream open. */
  read() {
    this.#askedAt = this.#now();
    if (this.#open === null && this.#askedAt >= this.#retryAt) this.#start();
    return { numbers: this.#numbers, problem: this.#problem };
  }
  close() {
    this.#open?.abort();
  }
  #start() {
    const controller = new AbortController();
    const stream = this.#reader.live(controller.signal);
    if (stream === null) {
      this.#problem = "off";
      return;
    }
    this.#open = controller;
    void this.#follow(stream, controller);
  }
  async #follow(stream, controller) {
    try {
      for await (const update of stream) {
        const parsed = liveUpdate.safeParse(update);
        if (parsed.success) {
          this.#numbers = numbersOf(parsed.data);
          this.#problem = null;
        }
        if (this.#now() - this.#askedAt > IDLE_MS) break;
      }
    } catch (error) {
      this.#problem = error instanceof import_client.ShardlensClientError ? (0, import_shardlensReader.problemOf)(error) ?? "unreachable" : "unreachable";
      const wait = error instanceof import_client.ShardlensClientError ? (error.retryAfterSeconds ?? 0) * import_constants.SECOND_MS : 0;
      this.#retryAt = this.#now() + Math.max(RETRY_MS, wait);
    } finally {
      controller.abort();
      if (this.#open === controller) this.#open = null;
      this.#numbers = null;
    }
  }
}
const feeds = /* @__PURE__ */ new WeakMap();
function liveFeedFor(client) {
  let feed = feeds.get(client);
  if (feed === void 0) {
    feed = new LiveFeed((0, import_shardlensReader.readerFor)(client));
    feeds.set(client, feed);
  }
  return feed;
}
function closeLiveFeed(client) {
  feeds.get(client)?.close();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  LiveFeed,
  closeLiveFeed,
  liveFeedFor
});
//# sourceMappingURL=liveFeed.util.js.map