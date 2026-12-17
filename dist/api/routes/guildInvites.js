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
var guildInvites_exports = {};
__export(guildInvites_exports, {
  guildInvites: () => guildInvites
});
module.exports = __toCommonJS(guildInvites_exports);
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_invites = require("../../lib/invites/index.js");
var import_shared = require("@testify/shared");
const guildInvites = new import_hono.Hono();
guildInvites.use("*", import_session.requireGuild);
guildInvites.get("/", async (context) => context.json(await (0, import_invites.readInviteOverview)((0, import_context.guildOf)(context))));
guildInvites.patch("/", async (context) => {
  const patch = await (0, import_validate.parseBody)(context, import_shared.inviteSettingsPatch);
  const settings = await (0, import_invites.applyInviteSettings)((0, import_context.guildOf)(context), patch, context.get("session")?.userId ?? null);
  await (0, import_audit.auditChange)(context, {
    action: "invites.update",
    summary: patch.enabled === void 0 ? "Changed invite tracking" : `Turned invite tracking ${patch.enabled ? "on" : "off"}`,
    after: settings
  });
  return context.json(settings);
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  guildInvites
});
//# sourceMappingURL=guildInvites.js.map