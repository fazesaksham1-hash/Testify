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
var discord_exports = {};
__export(discord_exports, {
  MAX_RETRY_WAIT_MS: () => MAX_RETRY_WAIT_MS,
  authoriseUrl: () => authoriseUrl,
  avatarUrl: () => avatarUrl,
  callbackUrl: () => callbackUrl,
  canManage: () => canManage,
  exchangeCode: () => exchangeCode,
  fetchGuilds: () => fetchGuilds,
  fetchUser: () => fetchUser,
  guildIconUrl: () => guildIconUrl,
  refreshTokens: () => refreshTokens,
  retryAfterMs: () => retryAfterMs,
  startLogin: () => startLogin,
  statesMatch: () => statesMatch
});
module.exports = __toCommonJS(discord_exports);
var import_node_crypto = require("node:crypto");
var import_discord = require("discord.js");
var import_errors = require("./errors.js");
const API = "https://discord.com/api/v10";
const SCOPES = "identify guilds";
function callbackUrl(baseUrl) {
  return `${baseUrl.replace(/\/+$/, "")}/api/auth/callback`;
}
function startLogin(returnTo) {
  return {
    state: (0, import_node_crypto.randomBytes)(32).toString("base64url"),
    verifier: (0, import_node_crypto.randomBytes)(32).toString("base64url"),
    returnTo
  };
}
function authoriseUrl(clientId, baseUrl, pending) {
  const challenge = (0, import_node_crypto.createHash)("sha256").update(pending.verifier).digest("base64url");
  const query = new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    scope: SCOPES,
    state: pending.state,
    redirect_uri: callbackUrl(baseUrl),
    code_challenge: challenge,
    code_challenge_method: "S256",
    // Skips the consent screen for anyone who has authorised before, which makes returning feel instant.
    prompt: "none"
  });
  return `https://discord.com/oauth2/authorize?${query.toString()}`;
}
function statesMatch(fromDiscord, fromCookie) {
  const left = Buffer.from(fromDiscord);
  const right = Buffer.from(fromCookie);
  return left.length > 0 && left.length === right.length && (0, import_node_crypto.timingSafeEqual)(left, right);
}
async function token(body) {
  const response = await fetch(`${API}/oauth2/token`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body
  });
  if (!response.ok) throw new import_errors.UpstreamProblem(response.status, "Discord would not complete the sign-in. Try again.");
  const data = await response.json();
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: new Date(Date.now() + data.expires_in * 1e3)
  };
}
async function exchangeCode(credentials, code, verifier) {
  return token(
    new URLSearchParams({
      client_id: credentials.clientId,
      client_secret: credentials.clientSecret,
      grant_type: "authorization_code",
      code,
      redirect_uri: callbackUrl(credentials.baseUrl),
      code_verifier: verifier
    })
  );
}
async function refreshTokens(credentials, refreshToken) {
  return token(
    new URLSearchParams({
      client_id: credentials.clientId,
      client_secret: credentials.clientSecret,
      grant_type: "refresh_token",
      refresh_token: refreshToken
    })
  );
}
const MAX_RETRY_WAIT_MS = 3e3;
function retryAfterMs(response) {
  const seconds = Number(response.headers.get("retry-after"));
  return Number.isFinite(seconds) && seconds > 0 ? Math.ceil(seconds * 1e3) : null;
}
async function authed(path, accessToken) {
  const request = () => fetch(`${API}${path}`, { headers: { authorization: `Bearer ${accessToken}` } });
  let response = await request();
  const delay = response.status === 429 ? retryAfterMs(response) : null;
  if (delay !== null && delay <= MAX_RETRY_WAIT_MS) {
    await new Promise((resolve) => setTimeout(resolve, delay));
    response = await request();
  }
  if (response.status === 401) throw new import_errors.ApiProblem(401, "unauthenticated", "Discord no longer accepts that sign-in.");
  if (!response.ok) throw new import_errors.UpstreamProblem(response.status, "Discord did not answer. Try again shortly.");
  return await response.json();
}
async function fetchUser(accessToken) {
  const user = await authed("/users/@me", accessToken);
  return {
    id: user.id,
    username: user.global_name ?? user.username,
    avatar: user.avatar,
    avatarUrl: avatarUrl(user.id, user.avatar)
  };
}
async function fetchGuilds(accessToken) {
  return authed("/users/@me/guilds", accessToken);
}
function avatarUrl(userId, avatar) {
  return avatar === null ? null : `https://cdn.discordapp.com/avatars/${userId}/${avatar}.png?size=128`;
}
function guildIconUrl(guildId, icon) {
  return icon === null ? null : `https://cdn.discordapp.com/icons/${guildId}/${icon}.png?size=128`;
}
const MANAGES = [import_discord.PermissionFlagsBits.Administrator, import_discord.PermissionFlagsBits.ManageGuild];
function canManage(permissions) {
  try {
    const held = BigInt(permissions);
    return MANAGES.some((flag) => (held & flag) === flag);
  } catch {
    return false;
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  MAX_RETRY_WAIT_MS,
  authoriseUrl,
  avatarUrl,
  callbackUrl,
  canManage,
  exchangeCode,
  fetchGuilds,
  fetchUser,
  guildIconUrl,
  refreshTokens,
  retryAfterMs,
  startLogin,
  statesMatch
});
//# sourceMappingURL=discord.js.map