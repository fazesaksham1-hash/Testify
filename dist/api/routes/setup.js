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
var setup_exports = {};
__export(setup_exports, {
  setup: () => setup
});
module.exports = __toCommonJS(setup_exports);
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_settings = require("../../lib/settings/index.js");
var import_shared = require("@testify/shared");
const setup = new import_hono.Hono();
setup.use("*", import_session.requireGuild);
function scopeOf(context) {
  return {
    guild: (0, import_context.guildOf)(context),
    actor: { member: context.get("member"), isOwner: context.get("isOwner") === true }
  };
}
const SUMMARY = {
  levelling: "Turned levelling on from the setup checklist",
  welcome: "Turned welcome messages on from the setup checklist",
  "audit-log": "Turned audit logging on from the setup checklist"
};
setup.get("/", async (context) => {
  const { guild, actor } = scopeOf(context);
  return context.json(await (0, import_settings.readSetupChecklist)(guild, actor, context.get("client").featuresOff));
});
setup.post("/:step", async (context) => {
  const { guild, actor } = scopeOf(context);
  const { step } = (0, import_validate.parseParams)(context, import_shared.setupStepParams);
  const { checklist, channelId } = await (0, import_settings.runSetupStep)(guild, actor, step, context.get("client").featuresOff);
  await (0, import_audit.auditChange)(context, {
    action: `setup.${step}`,
    summary: SUMMARY[step],
    before: { enabled: false },
    after: { enabled: true, ...channelId === null ? {} : { channelId } }
  });
  return context.json(checklist);
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  setup
});
//# sourceMappingURL=setup.js.map