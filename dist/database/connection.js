"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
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
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var connection_exports = {};
__export(connection_exports, {
  connectDatabase: () => connectDatabase,
  databaseConnected: () => databaseConnected,
  disconnectDatabase: () => disconnectDatabase,
  explainConnectionFailure: () => explainConnectionFailure,
  pingDatabase: () => pingDatabase
});
module.exports = __toCommonJS(connection_exports);
var import_node_dns = require("node:dns");
var import_mongoose = __toESM(require("mongoose"));
var import_errors = require("../core/errors.js");
let everConnected = false;
let closing = false;
function explainConnectionFailure(error, uri) {
  const { code, message } = error;
  const text = message ?? String(error);
  if (code === "ECONNREFUSED" && text.includes("querySrv")) {
    const servers = (0, import_node_dns.getServers)();
    return [
      "Node could not look up the database's address.",
      "",
      "A `mongodb+srv://` string needs a DNS SRV lookup. Node does those with its",
      "own resolver rather than the operating system's, and it could not reach the",
      "servers it was told to use:",
      "",
      `  ${servers.join(", ")}`,
      "",
      "This is why `nslookup` can work while the bot still fails \u2014 they do not ask",
      "the same resolver. An address starting `fe80::` above is the usual cause:",
      "that is your router advertised over IPv6, and Node's resolver cannot use it.",
      "",
      "Either of these fixes it:",
      "  1. Set real DNS servers \u2014 1.1.1.1 and 8.8.8.8.",
      "     macOS: System Settings \u2192 Network \u2192 your connection \u2192 Details \u2192 DNS.",
      "     Then check `cat /etc/resolv.conf` shows them.",
      "  2. Use a connection string with no SRV lookup in it. In Atlas:",
      "     Connect \u2192 Drivers \u2192 Node.js 2.2.12 or earlier. It starts `mongodb://`",
      "     and names the hosts directly.",
      "",
      `  Confirm the diagnosis with:  nslookup -type=SRV ${srvHostOf(uri)}`,
      "  If that works but this does not, it is definitely the resolver above."
    ].join("\n");
  }
  if (code === "ENOTFOUND" || code === "ENODATA") {
    return [
      "That database hostname does not exist.",
      "",
      "Check MONGODB_URI for a typo, and that the cluster has not been deleted.",
      "A paused Atlas cluster looks like this too \u2014 resume it in Atlas."
    ].join("\n");
  }
  if (text.includes("Authentication failed") || text.includes("bad auth")) {
    return [
      "The database rejected your username or password.",
      "",
      "Check them in Atlas under Database Access. If the password contains any of",
      "@ : / ? # [ ] then it has to be percent-encoded in the connection string."
    ].join("\n");
  }
  if (text.includes("timed out") || text.includes("ServerSelection")) {
    return [
      "The database did not answer in time.",
      "",
      "The usual cause is that your IP address is not allowed. In Atlas go to",
      "Network Access and add your current IP, or 0.0.0.0/0 while you are testing."
    ].join("\n");
  }
  return `Could not connect to MongoDB: ${text}`;
}
function hostOf(uri) {
  return /^mongodb(?:\+srv)?:\/\/(?:[^@/]*@)?([^/?,]+)/.exec(uri)?.[1] ?? "the configured address";
}
function srvHostOf(uri) {
  const host = /^mongodb\+srv:\/\/(?:[^@]*@)?([^/?]+)/.exec(uri)?.[1];
  return host === void 0 ? "your-cluster-host" : `_mongodb._tcp.${host}`;
}
async function connectDatabase(options) {
  const retries = options.retries ?? 5;
  const retryDelayMs = options.retryDelayMs ?? 2e3;
  import_mongoose.default.set("strictQuery", true);
  closing = false;
  import_mongoose.default.connection.on("disconnected", () => {
    if (everConnected && !closing)
      options.logger.warn("[DATABASE] Lost the connection to MongoDB. Mongoose is reconnecting on its own.");
  });
  import_mongoose.default.connection.on("reconnected", () => {
    options.logger.info("[DATABASE] Reconnected to MongoDB.");
  });
  import_mongoose.default.connection.on("error", (error) => {
    if (everConnected && !closing)
      options.logger.error({ err: (0, import_errors.toError)(error) }, "[DATABASE_ERROR] The MongoDB connection reported an error.");
  });
  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      await import_mongoose.default.connect(options.uri, { serverSelectionTimeoutMS: 1e4 });
      everConnected = true;
      options.logger.debug({ database: import_mongoose.default.connection.name }, "[DATABASE] Connected to MongoDB.");
      return import_mongoose.default;
    } catch (error) {
      if (attempt === retries) throw new import_errors.SetupError(explainConnectionFailure(error, options.uri));
      const delay = retryDelayMs * attempt;
      options.logger.warn(
        `[DATABASE] Cannot reach MongoDB at ${hostOf(options.uri)} yet (try ${String(attempt)} of ${String(retries)}). Trying again in ${String(delay / 1e3)}s \u2014 is it running?`
      );
      await new Promise((done) => setTimeout(done, delay));
    }
  }
  throw new Error("unreachable");
}
function databaseConnected() {
  return import_mongoose.default.connection.readyState === import_mongoose.default.ConnectionStates.connected;
}
async function pingDatabase(timeoutMs = 2e3) {
  const db = import_mongoose.default.connection.db;
  if (!databaseConnected() || db === void 0) return null;
  const started = performance.now();
  let timer;
  const expired = new Promise((resolve) => {
    timer = setTimeout(() => resolve("timeout"), timeoutMs);
  });
  try {
    const answer = await Promise.race([db.command({ ping: 1 }), expired]);
    return answer === "timeout" ? null : Math.round(performance.now() - started);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
async function disconnectDatabase() {
  closing = true;
  if (import_mongoose.default.connection.readyState === import_mongoose.default.ConnectionStates.disconnected) return;
  await import_mongoose.default.disconnect();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  connectDatabase,
  databaseConnected,
  disconnectDatabase,
  explainConnectionFailure,
  pingDatabase
});
//# sourceMappingURL=connection.js.map