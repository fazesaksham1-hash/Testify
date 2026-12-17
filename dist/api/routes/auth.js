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
var auth_exports = {};
__export(auth_exports, {
  auth: () => auth
});
module.exports = __toCommonJS(auth_exports);
var import_hono = require("hono");
var import_zod = require("zod");
var import_context = require("../context.js");
var import_cookies = require("../cookies.js");
var import_discord = require("../discord.js");
var import_errors = require("../errors.js");
var import_guildCache = require("../guildCache.js");
var import_session = require("../middleware/session.js");
var import_oauth = require("../oauth.js");
var import_validate = require("../validate.js");
var import_blacklistRepository = require("../../database/repositories/blacklistRepository.js");
var import_dashboardAccessRepository = require("../../database/repositories/dashboardAccessRepository.js");
var import_dashboardSessionRepository = require("../../database/repositories/dashboardSessionRepository.js");
var import_account = require("../../lib/account/index.js");
var import_bot = require("../../lib/bot/index.js");
var import_shared = require("@testify/shared");
const DAY_SECONDS = 24 * 60 * 60;
const REFRESH_WITHIN_MS = 60 * 60 * 1e3;
const pendingSchema = import_zod.z.object({ state: import_zod.z.string().min(1), verifier: import_zod.z.string().min(1), returnTo: import_shared.returnTo });
const loginQuery = import_zod.z.object({ returnTo: import_shared.returnTo.optional() });
const callbackQuery = import_zod.z.object({
  code: import_zod.z.string().min(1).max(200).optional(),
  state: import_zod.z.string().min(1).max(200).optional(),
  error: import_zod.z.string().max(100).optional()
});
const auth = new import_hono.Hono();
auth.get("/setup", (context) => {
  const env = context.get("env");
  const missing = (0, import_oauth.missingSettings)(env);
  const body = {
    configured: missing.length === 0,
    missing,
    redirectUri: (0, import_discord.callbackUrl)(env.DASHBOARD_BASE_URL ?? "http://localhost:5174")
  };
  return context.json(body);
});
auth.get("/login", (context) => {
  const oauth = (0, import_oauth.requireOauth)(context);
  const { returnTo } = (0, import_validate.parseQuery)(context, loginQuery);
  const pending = (0, import_discord.startLogin)(returnTo ?? "/guilds");
  (0, import_cookies.setOauthCookie)(context, context.get("env"), JSON.stringify(pending));
  return context.redirect((0, import_discord.authoriseUrl)(oauth.clientId, oauth.baseUrl, pending), 302);
});
auth.get("/callback", async (context) => {
  const oauth = (0, import_oauth.requireOauth)(context);
  const env = context.get("env");
  const query = (0, import_validate.parseQuery)(context, callbackQuery);
  const pending = readPending(context);
  (0, import_cookies.clearAuthCookies)(context, env);
  if (query.error !== void 0) return context.redirect("/sign-in?denied=1", 302);
  if (query.code === void 0 || query.state === void 0) throw (0, import_errors.badRequest)("That sign-in link is incomplete.");
  if (pending === null || !(0, import_discord.statesMatch)(query.state, pending.state)) {
    return context.redirect("/sign-in?error=state", 302);
  }
  const tokens = await (0, import_discord.exchangeCode)(oauth, query.code, pending.verifier);
  const user = await (0, import_discord.fetchUser)(tokens.accessToken);
  const issued = await (0, import_dashboardSessionRepository.createSession)(
    oauth.box,
    {
      userId: user.id,
      username: user.username,
      avatar: user.avatar,
      isOwner: context.get("client").isOwner(user.id),
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      tokenExpiresAt: tokens.expiresAt
    },
    oauth.sessionTtlDays
  );
  const maxAge = oauth.sessionTtlDays * DAY_SECONDS;
  (0, import_cookies.setSessionCookie)(context, env, issued.id, maxAge);
  (0, import_cookies.setCsrfCookie)(context, env, issued.csrfSecret, maxAge);
  return context.redirect(pending.returnTo, 302);
});
auth.post("/logout", import_session.requireAuth, async (context) => {
  await (0, import_dashboardSessionRepository.deleteSession)((0, import_context.sessionOf)(context)._id);
  (0, import_cookies.clearAuthCookies)(context, context.get("env"));
  return context.body(null, 204);
});
auth.post("/logout-all", import_session.requireAuth, async (context) => {
  await (0, import_dashboardSessionRepository.deleteSessionsFor)((0, import_context.sessionOf)(context).userId);
  import_guildCache.guildLists.forget((0, import_context.sessionOf)(context).userId);
  (0, import_cookies.clearAuthCookies)(context, context.get("env"));
  return context.body(null, 204);
});
auth.post("/erase", import_session.requireAuth, async (context) => {
  const session = (0, import_context.sessionOf)(context);
  const body = await (0, import_validate.parseBody)(context, import_shared.eraseAccountSchema);
  if (!(0, import_shared.confirmsName)(body.confirm, session.username, session.userId)) {
    throw (0, import_errors.badRequest)("Type your username or your Discord ID exactly to confirm.");
  }
  await (0, import_account.eraseAccount)(context.get("client"), session.userId);
  await (0, import_dashboardSessionRepository.deleteSessionsFor)(session.userId);
  import_guildCache.guildLists.forget(session.userId);
  (0, import_cookies.clearAuthCookies)(context, context.get("env"));
  return context.body(null, 204);
});
auth.get("/me", import_session.requireAuth, async (context) => {
  const oauth = (0, import_oauth.requireOauth)(context);
  const client = context.get("client");
  const session = (0, import_context.sessionOf)(context);
  const blocked = await (0, import_blacklistRepository.findBlacklistEntry)(session.userId);
  const body = {
    user: { id: session.userId, username: session.username, avatarUrl: (0, import_discord.avatarUrl)(session.userId, session.avatar) },
    // Read from the env per request. Removing someone from it and restarting must lock them out immediately.
    isOwner: client.isOwner(session.userId),
    // A blocked account can open no server, so Discord is not asked for its list.
    guilds: blocked === null ? await guildsFor(context, oauth, session) : [],
    blacklist: blocked === null ? null : {
      reason: blocked.reason,
      since: new Date(blocked.createdAt).toISOString(),
      owners: await (0, import_bot.ownerContacts)(client)
    }
  };
  return context.json(body);
});
function readPending(context) {
  const raw = (0, import_cookies.readCookie)(context, context.get("env"), import_cookies.OAUTH_COOKIE);
  if (raw === null) return null;
  try {
    return pendingSchema.parse(JSON.parse(raw));
  } catch {
    return null;
  }
}
async function guildsFor(context, oauth, session) {
  const client = context.get("client");
  const owner = client.isOwner(session.userId);
  const [guilds, given] = await Promise.all([rawGuilds(oauth, session), (0, import_dashboardAccessRepository.accessFor)(session.userId)]);
  const granted = new Map(given.map((access) => [access.guildId, access.areas.filter(import_shared.isAccessArea)]));
  return guilds.flatMap((guild) => {
    const memberCount = client.guilds.cache.get(guild.id)?.memberCount;
    const manages = owner || (0, import_discord.canManage)(guild.permissions);
    const areas = manages ? null : memberCount === void 0 ? void 0 : granted.get(guild.id);
    if (areas === void 0) return [];
    return [toManageable(guild, memberCount, (0, import_discord.canManage)(guild.permissions), areas)];
  }).sort((a, b) => Number(b.botPresent) - Number(a.botPresent) || a.name.localeCompare(b.name));
}
async function rawGuilds(oauth, session) {
  const fresh = import_guildCache.guildLists.fresh(session.userId);
  if (fresh !== null) return fresh;
  const accessToken = await usableToken(oauth, session);
  try {
    const guilds = await (0, import_discord.fetchGuilds)(accessToken);
    import_guildCache.guildLists.set(session.userId, guilds);
    return guilds;
  } catch (error) {
    const stale = error instanceof import_errors.UpstreamProblem ? import_guildCache.guildLists.stale(session.userId) : null;
    if (stale === null) throw error;
    return stale;
  }
}
const refreshing = /* @__PURE__ */ new Map();
async function usableToken(oauth, session) {
  const tokens = (0, import_dashboardSessionRepository.readTokens)(oauth.box, session);
  if (tokens === null) throw (0, import_errors.unauthorised)();
  if (session.tokenExpiresAt.getTime() - Date.now() >= REFRESH_WITHIN_MS) return tokens.accessToken;
  const pending = refreshing.get(session._id) ?? refreshAccess(oauth, session._id, tokens.refreshToken).finally(() => refreshing.delete(session._id));
  refreshing.set(session._id, pending);
  return pending;
}
async function refreshAccess(oauth, sessionId, refreshToken) {
  const refreshed = await (0, import_discord.refreshTokens)(oauth, refreshToken).catch(() => null);
  if (refreshed === null) throw (0, import_errors.unauthorised)();
  await (0, import_dashboardSessionRepository.updateTokens)(oauth.box, sessionId, {
    accessToken: refreshed.accessToken,
    refreshToken: refreshed.refreshToken,
    tokenExpiresAt: refreshed.expiresAt
  });
  return refreshed.accessToken;
}
function toManageable(guild, memberCount, canInvite, areas) {
  return {
    id: guild.id,
    name: guild.name,
    iconUrl: (0, import_discord.guildIconUrl)(guild.id, guild.icon),
    memberCount: memberCount ?? null,
    botPresent: memberCount !== void 0,
    canInvite,
    areas
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  auth
});
//# sourceMappingURL=auth.js.map