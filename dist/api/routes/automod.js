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
var automod_exports = {};
__export(automod_exports, {
  automod: () => automod
});
module.exports = __toCommonJS(automod_exports);
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_errors = require("../errors.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_brand = require("../../core/brand.js");
var import_moderation = require("../../lib/moderation/index.js");
var import_shared = require("@testify/shared");
const automod = new import_hono.Hono();
automod.use("*", import_session.requireGuild);
async function rulesFor(guild, botId) {
  if (!(0, import_moderation.canManageAutomod)(guild)) return { rules: [], canManage: false };
  return { rules: await (0, import_moderation.listAutomodRules)(guild, botId), canManage: true };
}
function botIdOf(context) {
  return context.get("client").user?.id ?? "";
}
automod.get("/", async (context) => context.json(await rulesFor((0, import_context.guildOf)(context), botIdOf(context))));
automod.post("/", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  if (!(0, import_moderation.canManageAutomod)(guild)) throw (0, import_errors.badRequest)(`${(0, import_brand.botName)()} needs the Manage Server permission to add a rule.`);
  const body = await (0, import_validate.parseBody)(context, import_shared.automodCreate);
  const session = context.get("session");
  const rule = await (0, import_moderation.createAutomodRule)(guild, body, `Added from the dashboard by ${session?.username ?? "an admin"}`);
  await (0, import_audit.auditChange)(context, { action: "automod.create", summary: `Added the AutoMod rule ${rule.name}` });
  return context.json(await rulesFor(guild, botIdOf(context)));
});
automod.patch("/:ruleId", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const { ruleId } = (0, import_validate.parseParams)(context, import_shared.automodRuleParam);
  const { enabled } = await (0, import_validate.parseBody)(context, import_shared.automodPatch);
  const rule = await ruleIn(guild, ruleId, (0, import_brand.botName)());
  const change = await (0, import_moderation.changeRule)(() => rule.setEnabled(enabled, "Changed from the dashboard"));
  if (change.outcome === "gone") throw ruleGone();
  answerFor(context, rule, change, "change");
  await (0, import_audit.auditChange)(context, {
    action: "automod.update",
    summary: `${enabled ? "Enabled" : "Disabled"} the AutoMod rule ${rule.name}`
  });
  return context.json(await rulesFor(guild, botIdOf(context)));
});
automod.delete("/:ruleId", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const { ruleId } = (0, import_validate.parseParams)(context, import_shared.automodRuleParam);
  const rule = await ruleIn(guild, ruleId, (0, import_brand.botName)());
  const change = await (0, import_moderation.changeRule)(() => rule.delete("Removed from the dashboard"));
  answerFor(context, rule, change, "remove");
  if (change.outcome === "done") {
    await (0, import_audit.auditChange)(context, { action: "automod.delete", summary: `Removed the AutoMod rule ${rule.name}` });
  }
  return context.json(await rulesFor(guild, botIdOf(context)));
});
const ruleGone = () => (0, import_errors.notFound)("rule_not_found", "There is no AutoMod rule with that id in this server.");
function answerFor(context, rule, change, verb) {
  if (change.outcome === "unavailable")
    throw new import_errors.UpstreamProblem(change.status, "Discord did not answer. Try again shortly.");
  if (change.outcome !== "refused") return;
  context.get("client").logger.warn(
    {
      discordMessage: change.message,
      guildId: rule.guild.id,
      ruleId: rule.id,
      creatorId: rule.creatorId,
      status: change.status,
      code: change.code
    },
    `[AUTOMOD] Discord refused to ${verb} an AutoMod rule. Its code says why; the rule can still be changed in Discord.`
  );
  throw new import_errors.ApiProblem(
    409,
    "automod_refused",
    `Discord would not let ${(0, import_brand.botName)()} ${verb} that rule. ${verb === "remove" ? "Remove" : "Change"} it in Discord under Server Settings \u2192 AutoMod instead.`
  );
}
async function ruleIn(guild, ruleId, bot) {
  if (!(0, import_moderation.canManageAutomod)(guild)) throw (0, import_errors.badRequest)(`${bot} needs the Manage Server permission to change a rule.`);
  const rule = await guild.autoModerationRules.fetch(ruleId).catch(() => null);
  if (rule === null) throw (0, import_errors.notFound)("rule_not_found", "There is no AutoMod rule with that id in this server.");
  return rule;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  automod
});
//# sourceMappingURL=automod.js.map