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
var guildTuning_exports = {};
__export(guildTuning_exports, {
  guildTuning: () => guildTuning
});
module.exports = __toCommonJS(guildTuning_exports);
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_errors = require("../errors.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_tuningRepository = require("../../database/repositories/tuningRepository.js");
var import_shared = require("@testify/shared");
const guildTuning = new import_hono.Hono();
const SCREEN_OF = {
  payRate: "economy",
  startingWallet: "economy",
  robbing: "economy",
  xpRate: "levelling",
  xpCooldownSeconds: "levelling"
};
guildTuning.use("*", import_session.requireGuild);
guildTuning.get("/", async (context) => context.json(await (0, import_tuningRepository.getTuning)((0, import_context.guildIdOf)(context))));
guildTuning.patch("/", async (context) => {
  const patch = await (0, import_validate.parseBody)(context, import_shared.tuningPatch);
  const fields = Object.keys(SCREEN_OF).filter((field) => patch[field] !== void 0);
  if (fields.some((field) => !(0, import_context.opensArea)(context, SCREEN_OF[field]))) {
    throw (0, import_errors.forbidden)("not_granted", "Your access to that server does not include this.");
  }
  const before = await (0, import_tuningRepository.getTuning)((0, import_context.guildIdOf)(context));
  const tuning = await (0, import_tuningRepository.saveTuning)((0, import_context.guildIdOf)(context), patch, context.get("session")?.userId ?? null);
  await (0, import_audit.auditChange)(context, {
    action: "tuning.update",
    summary: "Changed the economy and XP rates",
    before,
    after: tuning
  });
  return context.json(tuning);
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  guildTuning
});
//# sourceMappingURL=guildTuning.js.map