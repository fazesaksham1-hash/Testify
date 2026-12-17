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
var dashboardSessionRepository_exports = {};
__export(dashboardSessionRepository_exports, {
  createSession: () => createSession,
  deleteSession: () => deleteSession,
  deleteSessionsFor: () => deleteSessionsFor,
  endOtherSessions: () => endOtherSessions,
  endSessionByHandle: () => endSessionByHandle,
  findSession: () => findSession,
  readTokens: () => readTokens,
  sessionHandleOf: () => sessionHandleOf,
  sessionsFor: () => sessionsFor,
  storedSessionId: () => storedSessionId,
  touchSession: () => touchSession,
  updateTokens: () => updateTokens
});
module.exports = __toCommonJS(dashboardSessionRepository_exports);
var import_node_crypto = require("node:crypto");
var import_constants = require("../../config/constants.js");
var import_dashboardSession = require("../models/dashboardSession.schema.js");
function token() {
  return (0, import_node_crypto.randomBytes)(32).toString("base64url");
}
function storedSessionId(cookie) {
  return (0, import_node_crypto.createHash)("sha256").update(cookie).digest("hex");
}
async function createSession(box, session, ttlDays) {
  const id = token();
  const csrfSecret = token();
  const expiresAt = new Date(Date.now() + ttlDays * import_constants.DAY_MS);
  await import_dashboardSession.DashboardSessions.create({
    _id: storedSessionId(id),
    userId: session.userId,
    username: session.username,
    avatar: session.avatar,
    isOwner: session.isOwner,
    csrfSecret,
    accessToken: box.seal(session.accessToken),
    refreshToken: box.seal(session.refreshToken),
    tokenExpiresAt: session.tokenExpiresAt,
    lastSeenAt: /* @__PURE__ */ new Date(),
    expiresAt
  });
  return { id, csrfSecret, expiresAt };
}
async function findSession(cookie) {
  const session = await import_dashboardSession.DashboardSessions.findById(storedSessionId(cookie)).lean().exec();
  if (session === null) return null;
  return session.expiresAt.getTime() > Date.now() ? session : null;
}
async function touchSession(id, ttlDays) {
  await import_dashboardSession.DashboardSessions.updateOne(
    { _id: id },
    { $set: { lastSeenAt: /* @__PURE__ */ new Date(), expiresAt: new Date(Date.now() + ttlDays * import_constants.DAY_MS) } }
  ).exec();
}
function readTokens(box, session) {
  const accessToken = box.open(session.accessToken);
  const refreshToken = box.open(session.refreshToken);
  if (accessToken === null || refreshToken === null) return null;
  return { accessToken, refreshToken };
}
async function updateTokens(box, id, tokens) {
  await import_dashboardSession.DashboardSessions.updateOne(
    { _id: id },
    {
      $set: {
        accessToken: box.seal(tokens.accessToken),
        refreshToken: box.seal(tokens.refreshToken),
        tokenExpiresAt: tokens.tokenExpiresAt
      }
    }
  ).exec();
}
async function deleteSession(id) {
  await import_dashboardSession.DashboardSessions.deleteOne({ _id: id }).exec();
}
async function deleteSessionsFor(userId) {
  return (await import_dashboardSession.DashboardSessions.deleteMany({ userId }).exec()).deletedCount;
}
function sessionHandleOf(id) {
  return (0, import_node_crypto.createHash)("sha256").update(id).digest("hex").slice(0, 24);
}
async function sessionsFor(userId, currentId) {
  const rows = await import_dashboardSession.DashboardSessions.find({ userId }, { createdAt: 1, lastSeenAt: 1, expiresAt: 1 }).sort({ lastSeenAt: -1 }).lean().exec();
  return rows.map((row) => ({
    handle: sessionHandleOf(row._id),
    createdAt: row.createdAt,
    lastSeenAt: row.lastSeenAt,
    expiresAt: row.expiresAt,
    current: row._id === currentId
  }));
}
async function endSessionByHandle(userId, handle, currentId) {
  const rows = await import_dashboardSession.DashboardSessions.find({ userId }, { _id: 1 }).lean().exec();
  const match = rows.find((row) => row._id !== currentId && sessionHandleOf(row._id) === handle);
  if (match === void 0) return false;
  return (await import_dashboardSession.DashboardSessions.deleteOne({ _id: match._id, userId }).exec()).deletedCount > 0;
}
async function endOtherSessions(userId, currentId) {
  return (await import_dashboardSession.DashboardSessions.deleteMany({ userId, _id: { $ne: currentId } }).exec()).deletedCount;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createSession,
  deleteSession,
  deleteSessionsFor,
  endOtherSessions,
  endSessionByHandle,
  findSession,
  readTokens,
  sessionHandleOf,
  sessionsFor,
  storedSessionId,
  touchSession,
  updateTokens
});
//# sourceMappingURL=dashboardSessionRepository.js.map