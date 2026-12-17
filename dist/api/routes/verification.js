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
var verification_exports = {};
__export(verification_exports, {
  verification: () => verification
});
module.exports = __toCommonJS(verification_exports);
var import_discord = require("discord.js");
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_errors = require("../errors.js");
var import_reach = require("../middleware/reach.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_brand = require("../../core/brand.js");
var import_verificationRepository = require("../../database/repositories/verificationRepository.js");
var import_roles = require("../../lib/roles/index.js");
var import_settings = require("../../lib/settings/index.js");
var import_shared = require("@testify/shared");
const verification = new import_hono.Hono();
verification.use("*", import_session.requireGuild);
verification.get("/", async (context) => context.json(await (0, import_settings.readVerificationConfig)((0, import_context.guildOf)(context))));
verification.patch("/", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const patch = await (0, import_validate.parseBody)(context, import_shared.verificationPatchSchema);
  if (typeof patch.roleId === "string") {
    (0, import_reach.demandPermission)(context, import_discord.PermissionFlagsBits.ManageRoles);
    (0, import_reach.requireGrantable)(context, [patch.roleId], import_roles.offerProblem);
  }
  const before = await (0, import_settings.readVerificationConfig)(guild);
  if (patch.enabled === false) {
    await (0, import_verificationRepository.deleteVerifyConfig)(guild.id);
    return answer(context, guild, patch, before);
  }
  const stored = (0, import_settings.normaliseVerify)(await (0, import_verificationRepository.getVerifyConfig)(guild.id));
  const next = {
    ...stored,
    channelId: patch.channelId ?? stored.channelId,
    roleId: patch.roleId ?? stored.roleId,
    message: patch.message ?? stored.message,
    // A panel posted in the old channel is not the panel in the new one, so the id cannot carry over.
    messageId: patch.channelId !== void 0 && patch.channelId !== stored.channelId ? null : stored.messageId
  };
  if (next.channelId === null || next.roleId === null) {
    throw (0, import_errors.badRequest)("Choose a channel and a role before turning verification on.");
  }
  if ((0, import_settings.roleTooHigh)(guild, next.roleId)) {
    const name = (0, import_brand.botName)();
    throw (0, import_errors.badRequest)(`That role sits at or above ${name}'s own, so ${name} cannot give it to anybody.`);
  }
  const shouldPublish = patch.publish === true || next.messageId !== null && patch.message !== void 0;
  if (shouldPublish && (0, import_settings.isReady)(next)) next.messageId = await (0, import_settings.publishVerifyPanel)(guild, next);
  await (0, import_verificationRepository.saveVerifyConfig)(guild.id, {
    channelId: next.channelId,
    roleId: next.roleId,
    message: next.message,
    messageId: next.messageId
  });
  return answer(context, guild, patch, before);
});
async function answer(context, guild, patch, before) {
  const after = await (0, import_settings.readVerificationConfig)(guild);
  await (0, import_audit.auditSettings)(context, { action: "verification.update", summary: summarise(patch), before, after });
  return context.json(after);
}
function summarise(patch) {
  const parts = [];
  if (patch.enabled === false) parts.push("Turned verification off");
  if (patch.channelId !== void 0) parts.push("Changed the verification channel");
  if (patch.roleId !== void 0) parts.push("Changed the verified role");
  if (patch.message !== void 0) parts.push("Edited what the panel says");
  if (patch.publish === true) parts.push("Posted the verification panel");
  return parts.length === 0 ? "Changed the verification settings" : parts.join(", ");
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  verification
});
//# sourceMappingURL=verification.js.map