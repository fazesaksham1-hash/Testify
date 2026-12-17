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
var account_exports = {};
__export(account_exports, {
  account: () => account
});
module.exports = __toCommonJS(account_exports);
var import_hono = require("hono");
var import_context = require("../context.js");
var import_errors = require("../errors.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_dashboardAuditRepository = require("../../database/repositories/dashboardAuditRepository.js");
var import_dashboardSessionRepository = require("../../database/repositories/dashboardSessionRepository.js");
var import_profileRepository = require("../../database/repositories/profileRepository.js");
var import_reminderRepository = require("../../database/repositories/reminderRepository.js");
var import_info = require("../../lib/info/index.js");
var import_reminders = require("../../lib/reminders/index.js");
var import_shared = require("@testify/shared");
const account = new import_hono.Hono();
account.use("*", import_session.requireAuth);
function guildNameOf(context, guildId) {
  return guildId === null ? null : context.get("client").guilds.cache.get(guildId)?.name ?? null;
}
const PROFILE_REFUSALS = {
  profanity: "Take out the words that are not allowed.",
  birthday: "Pick a real date, no later than today."
};
const reminderGone = () => (0, import_errors.notFound)("reminder_not_found", "That reminder has already gone off or been cancelled.");
function toReminder(context, reminder) {
  return {
    id: reminder.id,
    text: reminder.text,
    dueAt: reminder.dueAt.toISOString(),
    deliver: reminder.deliver,
    canPing: (0, import_reminders.canPingHere)(reminder),
    guildId: reminder.guildId,
    guildName: guildNameOf(context, reminder.guildId)
  };
}
account.get("/history", async (context) => {
  const { userId } = (0, import_context.sessionOf)(context);
  const query = (0, import_validate.parseQuery)(context, import_shared.accountHistoryQuery);
  const perPage = import_shared.ACCOUNT_LIMITS.historyPerPage;
  const [{ items, total }, servers] = await Promise.all([
    (0, import_dashboardAuditRepository.auditsBy)(userId, query.page, perPage, query.server),
    (0, import_dashboardAuditRepository.auditServersOf)(userId)
  ]);
  const body = {
    items: items.map((row) => ({
      id: row._id.toString(),
      at: row.at.toISOString(),
      guildId: row.guildId,
      guildName: guildNameOf(context, row.guildId),
      source: row.source === "command" ? "command" : "dashboard",
      summary: row.summary
    })),
    total,
    page: query.page,
    perPage,
    servers: servers.filter((id) => id !== null).map((id) => ({ id, name: guildNameOf(context, id) })).sort((a, b) => (a.name ?? "\uFFFF").localeCompare(b.name ?? "\uFFFF"))
  };
  return context.json(body);
});
account.get("/reminders", async (context) => {
  const reminders = await (0, import_reminderRepository.listReminders)((0, import_context.sessionOf)(context).userId);
  return context.json(reminders.map((reminder) => toReminder(context, reminder)));
});
account.put("/reminders/:reminderId/deliver", async (context) => {
  const { userId } = (0, import_context.sessionOf)(context);
  const { reminderId } = (0, import_validate.parseParams)(context, import_shared.reminderParams);
  const { deliver } = await (0, import_validate.parseBody)(context, import_shared.reminderRouteSchema);
  const reminder = await (0, import_reminderRepository.findReminder)(userId, reminderId);
  if (reminder === null) throw reminderGone();
  if (deliver === "channel" && !(0, import_reminders.canPingHere)(reminder)) {
    throw (0, import_errors.badRequest)("A reminder set in a direct message can only be delivered by one.");
  }
  const changed = await (0, import_reminderRepository.setReminderDelivery)(userId, reminderId, deliver);
  if (changed === null) throw reminderGone();
  return context.json(toReminder(context, changed));
});
account.patch("/reminders/:reminderId", async (context) => {
  const { userId } = (0, import_context.sessionOf)(context);
  const { reminderId } = (0, import_validate.parseParams)(context, import_shared.reminderParams);
  const { text, dueAt } = await (0, import_validate.parseBody)(context, import_shared.reminderEditBody);
  const when = new Date(dueAt);
  const problem = (0, import_shared.reminderTimeProblem)(when);
  if (problem !== null) throw new import_errors.ApiProblem(400, problem, "Pick a time from a minute to a year from now.");
  const changed = await (0, import_reminderRepository.editReminder)(userId, reminderId, { text, dueAt: when });
  if (changed === null) throw reminderGone();
  return context.json(toReminder(context, changed));
});
account.delete("/reminders/:reminderId", async (context) => {
  const { reminderId } = (0, import_validate.parseParams)(context, import_shared.reminderParams);
  if (!await (0, import_reminderRepository.cancelReminder)((0, import_context.sessionOf)(context).userId, reminderId)) throw reminderGone();
  return context.body(null, 204);
});
account.get("/profile", async (context) => {
  const profile = await (0, import_profileRepository.getProfile)((0, import_context.sessionOf)(context).userId);
  const body = { profile: profile === null ? null : (0, import_info.toAccountProfile)(profile) };
  return context.json(body);
});
account.put("/profile", async (context) => {
  const { userId } = (0, import_context.sessionOf)(context);
  const fields = await (0, import_validate.parseBody)(context, import_shared.profileBody);
  const problem = (0, import_info.profileProblem)(fields);
  if (problem !== null) throw new import_errors.ApiProblem(400, problem, PROFILE_REFUSALS[problem]);
  const body = { profile: (0, import_info.toAccountProfile)(await (0, import_info.saveOwnProfile)(userId, fields)) };
  return context.json(body);
});
account.delete("/profile", async (context) => {
  if (!await (0, import_profileRepository.deleteProfile)((0, import_context.sessionOf)(context).userId)) {
    throw (0, import_errors.notFound)("profile_not_found", "You do not have a profile to delete.");
  }
  return context.body(null, 204);
});
account.get("/sessions", async (context) => {
  const session = (0, import_context.sessionOf)(context);
  const sessions = await (0, import_dashboardSessionRepository.sessionsFor)(session.userId, session._id);
  const body = sessions.map((row) => ({
    id: row.handle,
    createdAt: row.createdAt.toISOString(),
    lastSeenAt: row.lastSeenAt.toISOString(),
    expiresAt: row.expiresAt.toISOString(),
    current: row.current
  }));
  return context.json(body);
});
account.post("/sessions/others/end", async (context) => {
  const session = (0, import_context.sessionOf)(context);
  return context.json({ ended: await (0, import_dashboardSessionRepository.endOtherSessions)(session.userId, session._id) });
});
account.delete("/sessions/:sessionId", async (context) => {
  const session = (0, import_context.sessionOf)(context);
  const { sessionId } = (0, import_validate.parseParams)(context, import_shared.sessionParams);
  if (!await (0, import_dashboardSessionRepository.endSessionByHandle)(session.userId, sessionId, session._id)) {
    throw (0, import_errors.notFound)("session_not_found", "That sign-in has already ended, or it is the one you are using now.");
  }
  return context.body(null, 204);
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  account
});
//# sourceMappingURL=account.js.map