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
var ideas_exports = {};
__export(ideas_exports, {
  ideas: () => ideas
});
module.exports = __toCommonJS(ideas_exports);
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_errors = require("../errors.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_ideaRepository = require("../../database/repositories/ideaRepository.js");
var import_ideas = require("../../lib/ideas/index.js");
var import_shared = require("@testify/shared");
const ideas = new import_hono.Hono();
ideas.use("*", import_session.requireGuild);
ideas.get("/", async (context) => context.json(await (0, import_ideas.readIdeaSettings)((0, import_context.guildOf)(context))));
ideas.patch("/", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const patch = await (0, import_validate.parseBody)(context, import_shared.ideaSettingsPatch);
  const before = await (0, import_ideas.readIdeaSettings)(guild);
  const settings = await (0, import_ideas.applyIdeaSettings)(guild, patch, context.get("session")?.userId ?? null);
  await (0, import_audit.auditSettings)(context, {
    action: "ideas.update",
    before,
    after: settings,
    summary: patch.enabled === void 0 ? "Moved the idea board" : `Turned the idea board ${patch.enabled ? "on" : "off"}`
  });
  return context.json(settings);
});
ideas.get("/list", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const { status, page, perPage } = (0, import_validate.parseQuery)(context, import_shared.ideaListQuery);
  const { items, total } = await (0, import_ideaRepository.listIdeas)(guild.id, status, { skip: (page - 1) * perPage, limit: perPage });
  const body = { items: items.map(import_ideas.toIdeaRow), total, page, perPage };
  return context.json(body);
});
ideas.post("/:ideaId/decision", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const { ideaId } = (0, import_validate.parseParams)(context, import_shared.ideaParams);
  const decision = await (0, import_validate.parseBody)(context, import_shared.ideaDecision);
  const session = context.get("session");
  if (session === void 0) throw (0, import_errors.badRequest)("Sign in again to decide on an idea.");
  const decided = await (0, import_ideas.decideOnIdea)(context.get("client"), guild, ideaId, decision, {
    id: session.userId,
    name: session.username
  });
  await (0, import_audit.auditChange)(context, {
    action: "ideas.decide",
    summary: `Marked idea #${String(decided.number)} as ${decided.status}`
  });
  return context.json((0, import_ideas.toIdeaRow)(decided));
});
ideas.delete("/:ideaId", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const { ideaId } = (0, import_validate.parseParams)(context, import_shared.ideaParams);
  const removed = await (0, import_ideas.removeIdea)(guild, ideaId);
  if (removed === null) throw (0, import_errors.notFound)("idea_not_found", "There is no idea with that id in this server.");
  await (0, import_audit.auditChange)(context, { action: "ideas.delete", summary: `Deleted idea #${String(removed.number)}` });
  return context.body(null, 204);
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ideas
});
//# sourceMappingURL=ideas.js.map