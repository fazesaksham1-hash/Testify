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
var server_exports = {};
__export(server_exports, {
  createApi: () => createApi,
  listenAdvice: () => listenAdvice,
  startApi: () => startApi,
  worthRetrying: () => worthRetrying
});
module.exports = __toCommonJS(server_exports);
var import_node_server = require("@hono/node-server");
var import_hono = require("hono");
var import_body_limit = require("hono/body-limit");
var import_errors = require("./errors.js");
var import_blacklist = require("./middleware/blacklist.js");
var import_csrf = require("./middleware/csrf.js");
var import_features = require("./middleware/features.js");
var import_host = require("./middleware/host.js");
var import_rateLimit = require("./middleware/rateLimit.js");
var import_security = require("./middleware/security.js");
var import_session = require("./middleware/session.js");
var import_oauth = require("./oauth.js");
var import_account = require("./routes/account.js");
var import_analytics = require("./routes/analytics.js");
var import_appeals = require("./routes/appeals.js");
var import_auth = require("./routes/auth.js");
var import_bot = require("./routes/bot.js");
var import_commands = require("./routes/commands.js");
var import_control = require("./routes/control.js");
var import_guilds = require("./routes/guilds.js");
var import_health = require("./routes/health.js");
var import_notices = require("./routes/notices.js");
var import_owner = require("./routes/owner.js");
var import_screens = require("./routes/screens.js");
var import_site = require("./routes/site.js");
var import_status = require("./routes/status.js");
var import_support = require("./routes/support.js");
var import_static = require("./static.js");
var import_instance = require("../config/instance.js");
var import_errors2 = require("../core/errors.js");
var import_bot2 = require("../lib/bot/index.js");
var import_site2 = require("../lib/site/index.js");
var import_shared = require("@testify/shared");
const MAX_BODY_BYTES = 128 * 1024;
const GENERAL_LIMIT = { limit: 300, windowMs: 6e4 };
const SIGN_IN_LIMIT = { limit: 20, windowMs: 6e4 };
const SUPPORT_LIMIT = { limit: 10, windowMs: 6e4 };
const ERASE_LIMIT = { limit: 3, windowMs: 6e4 };
const APPEAL_LIMIT = { limit: import_shared.APPEAL_LIMITS.perMinute, windowMs: 6e4 };
const SOURCE_LIMIT = { limit: 10, windowMs: 6e4 };
const ADDRESS_MULTIPLIER = 6;
function limiterPair(window) {
  return {
    perCaller: new import_rateLimit.RateLimiter(window),
    perAddress: new import_rateLimit.RateLimiter({ ...window, limit: window.limit * ADDRESS_MULTIPLIER })
  };
}
function createApi(client, env) {
  const app = new import_hono.Hono();
  const general = limiterPair(GENERAL_LIMIT);
  const signIn = limiterPair(SIGN_IN_LIMIT);
  const asking = limiterPair(SUPPORT_LIMIT);
  const erasing = limiterPair(ERASE_LIMIT);
  const appealing = limiterPair(APPEAL_LIMIT);
  const reading = limiterPair(SOURCE_LIMIT);
  const oauth = (0, import_oauth.oauthConfigFrom)(env);
  const github = new import_site2.GitHubReader({
    repository: (0, import_instance.instanceConfig)().repository,
    version: (0, import_bot2.botVersion)(),
    token: env.SITE_GITHUB_TOKEN,
    logger: client.logger
  });
  app.use("*", async (context, next) => {
    context.set("client", client);
    context.set("env", env);
    context.set("oauth", oauth);
    await next();
  });
  app.use("*", (0, import_security.securityHeaders)(env));
  app.use("*", (0, import_host.refuseUnknownHost)(env));
  app.use("*", (0, import_rateLimit.rateLimit)(general, { name: "general", trustProxy: env.DASHBOARD_TRUST_PROXY }));
  app.use("*", (0, import_body_limit.bodyLimit)({ maxSize: MAX_BODY_BYTES, onError: () => raise((0, import_errors.badRequest)("That request is too large.")) }));
  app.use("/api/auth/login", (0, import_rateLimit.rateLimit)(signIn, { name: "sign-in", trustProxy: env.DASHBOARD_TRUST_PROXY }));
  app.use("/api/auth/callback", (0, import_rateLimit.rateLimit)(signIn, { name: "sign-in", trustProxy: env.DASHBOARD_TRUST_PROXY }));
  app.use("/api/support/ask", (0, import_rateLimit.rateLimit)(asking, { name: "support", trustProxy: env.DASHBOARD_TRUST_PROXY }));
  app.use("/api/auth/erase", (0, import_rateLimit.rateLimit)(erasing, { name: "erase", trustProxy: env.DASHBOARD_TRUST_PROXY }));
  app.use("/api/site/file", (0, import_rateLimit.rateLimit)(reading, { name: "source", trustProxy: env.DASHBOARD_TRUST_PROXY }));
  if (env.DASHBOARD_ENABLED) {
    app.on("POST", "/api/appeals/*", (0, import_rateLimit.rateLimit)(appealing, { name: "appeal", trustProxy: env.DASHBOARD_TRUST_PROXY }));
  }
  app.use("/api/*", import_session.loadSession);
  app.use("*", import_csrf.verifyCsrf);
  app.use("/api/*", import_blacklist.refuseBlacklisted);
  app.use("/api/*", import_features.refuseSwitchedOff);
  app.onError((error, context) => {
    const problem = (0, import_errors.asProblem)(error);
    if (error instanceof import_errors.UpstreamProblem) {
      client.logger.warn(
        { service: error.service, status: error.upstreamStatus, path: context.req.path, method: context.req.method },
        error.advice === null ? `[API] ${error.service} did not answer a request. The page offers a retry; nothing in the bot failed.` : `[API] ${error.service} refused a request. ${error.advice}`
      );
    } else if (problem.status >= 500) {
      client.logger.error(
        { err: (0, import_errors2.toError)(error), path: context.req.path, method: context.req.method },
        "[API_ERROR] A dashboard request failed"
      );
    } else {
      client.logger.debug(
        {
          code: problem.code,
          path: context.req.path,
          method: context.req.method,
          // The field and the rule it broke, never the value — `code: "invalid"` alone says nothing.
          ...problem.issues.length > 0 ? { issues: problem.issues.map((i) => `${i.path} ${i.message}`) } : {}
        },
        "[API] A dashboard request was refused"
      );
    }
    for (const [name, value] of Object.entries(problem.headers)) context.header(name, value);
    return context.json((0, import_errors.problemBody)(problem), problem.status);
  });
  app.notFound((context) => context.json((0, import_errors.problemBody)((0, import_errors.notFound)()), 404));
  app.route("/api/health", import_health.health);
  app.route("/api/bot", import_bot.bot);
  app.route("/api/site", (0, import_site.siteRoutes)(github));
  app.route("/api/support", import_support.supportArticles);
  app.route("/api/status", import_status.status);
  if (env.DASHBOARD_ENABLED) {
    app.route("/api/auth", import_auth.auth);
    app.route("/api/account", import_account.account);
    app.route("/api/appeals", import_appeals.appeals);
    app.route("/api/commands", import_commands.commands);
    app.route("/api/guilds", import_guilds.guilds);
    app.route("/api/owner", import_owner.owner);
    app.route("/api/analytics", import_analytics.analytics);
    app.route("/api/screens", import_screens.screens);
    app.route("/api/notices", import_notices.notices);
    app.route("/api/support", import_support.supportQuestions);
    app.route("/api/control", import_control.control);
  }
  return app;
}
function raise(problem) {
  throw problem;
}
function listenAdvice(error, port) {
  if (error.code === "EADDRINUSE") {
    return `[WEBSITE_ERROR] Port ${String(port)} is already in use. Stop whatever is on it, set DASHBOARD_PORT to a free port, or set SITE_ENABLED=false if you want no website. The bot is running without it.`;
  }
  if (error.code === "EACCES") {
    return `[WEBSITE_ERROR] Port ${String(port)} needs elevated privileges. Use a port above 1024. The bot is running without the website.`;
  }
  return "[WEBSITE_ERROR] The website could not start listening. The bot is running without it.";
}
const LISTEN_RETRIES = 5;
const LISTEN_RETRY_MS = 3e3;
function worthRetrying(error) {
  return error.code === "EADDRINUSE" || error.code === "EAGAIN";
}
function startApi(client, env, options = {}) {
  const retries = options.retries ?? LISTEN_RETRIES;
  const retryDelayMs = options.retryDelayMs ?? LISTEN_RETRY_MS;
  const app = createApi(client, env);
  (0, import_static.serveDashboard)(app, (0, import_static.dashboardRoot)(), (path) => (0, import_site2.readLinkPreview)(client, env, path), env.DASHBOARD_BASE_URL ?? null);
  const { promise: ready, resolve: listening, reject: failed } = Promise.withResolvers();
  let server = null;
  let retry = null;
  let closed = false;
  function attempt(remaining) {
    if (closed) return;
    server = (0, import_node_server.serve)({ fetch: app.fetch, port: env.DASHBOARD_PORT, hostname: env.DASHBOARD_BIND }, (info) => {
      const api = `http://${env.DASHBOARD_BIND}:${String(info.port)}`;
      client.logger.info(
        { api, open: (0, import_bot2.siteUrl)(env) ?? api },
        "[WEBSITE] The website is listening. Open it at the `open` address."
      );
      listening(info.port);
    });
    server.on("error", (error) => {
      if (remaining > 0 && worthRetrying(error)) {
        client.logger.warn(
          { port: env.DASHBOARD_PORT, attemptsLeft: remaining },
          "[WEBSITE] The port is still busy. Trying again shortly."
        );
        retry = setTimeout(() => attempt(remaining - 1), retryDelayMs);
        retry.unref();
        return;
      }
      client.logger.error(
        { err: error, port: env.DASHBOARD_PORT, bind: env.DASHBOARD_BIND },
        listenAdvice(error, env.DASHBOARD_PORT)
      );
      failed(error);
    });
  }
  attempt(retries);
  const running = {
    ready,
    close: () => new Promise((resolve) => {
      closed = true;
      if (retry !== null) clearTimeout(retry);
      if (server === null) return resolve();
      server.close(() => {
        resolve();
      });
    })
  };
  client.api = running;
  return running;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createApi,
  listenAdvice,
  startApi,
  worthRetrying
});
//# sourceMappingURL=server.js.map