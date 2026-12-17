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
var memberMenus_util_exports = {};
__export(memberMenus_util_exports, {
  assertMenuTarget: () => assertMenuTarget,
  timeoutForm: () => timeoutForm,
  timeoutFromMenu: () => timeoutFromMenu,
  warnForm: () => warnForm,
  warnFromMenu: () => warnFromMenu
});
module.exports = __toCommonJS(memberMenus_util_exports);
var import_strings = require("../../config/strings.js");
var import_errors = require("../../core/errors.js");
var import_components = require("../discord/components.util.js");
var import_duration = require("../format/duration.util.js");
var import_moderation = require("./moderation.constants.js");
var import_moderationActions = require("./moderationActions.util.js");
var import_sanctions = require("./sanctions.util.js");
var import_warnActions = require("./warnActions.util.js");
const REASON_LENGTH = 500;
function warnForm(target, ownerId) {
  return (0, import_components.modalForm)({
    id: import_moderation.MODERATION_FORM_ID,
    action: "warn",
    args: [target.id, ownerId],
    title: `Warn ${target.username}`,
    fields: [{ id: "reason", label: "Why they are being warned", paragraph: true, maxLength: REASON_LENGTH }]
  });
}
function timeoutForm(target, ownerId) {
  return (0, import_components.modalForm)({
    id: import_moderation.MODERATION_FORM_ID,
    action: "timeout",
    args: [target.id, ownerId],
    title: `Time out ${target.username}`,
    fields: [
      { id: "duration", label: "How long", placeholder: "10m, 2h or 3d", maxLength: 20 },
      { id: "reason", label: "Why", paragraph: true, required: false, maxLength: REASON_LENGTH }
    ]
  });
}
function assertMenuTarget(moderator, target, member, botId, needsMember) {
  if (target.bot) throw new import_errors.UserFacingError("Bots cannot be warned or timed out.");
  if (member === null) {
    if (needsMember) throw new import_errors.UserFacingError(import_strings.strings.moderation.memberNotFound);
    return;
  }
  const problem = (0, import_moderationActions.moderationProblem)(moderator, member, botId);
  if (problem !== null) throw new import_errors.UserFacingError(problem);
}
async function warnFromMenu(moderator, target, reason) {
  if (reason === "") throw new import_errors.UserFacingError("A warning needs a reason, which is sent to them.");
  const guild = moderator.guild;
  const member = await guild.members.fetch(target.id).catch(() => null);
  assertMenuTarget(moderator, target, member, guild.client.user.id, false);
  const issued = await (0, import_warnActions.issueWarning)({
    guild,
    user: target,
    member,
    moderator: { id: moderator.id, tag: moderator.user.username },
    reason
  });
  return (0, import_warnActions.warnedEmbed)(target, reason, issued);
}
async function timeoutFromMenu(moderator, target, duration, reason) {
  const durationMs = (0, import_duration.parseDuration)(duration);
  if (durationMs === null) {
    throw new import_errors.UserFacingError("That duration is not valid. Try something like `10m`, `2h` or `3d`.");
  }
  const guild = moderator.guild;
  const member = await guild.members.fetch(target.id).catch(() => null);
  assertMenuTarget(moderator, target, member, guild.client.user.id, true);
  if (member === null) throw new import_errors.UserFacingError(import_strings.strings.moderation.memberNotFound);
  const given = reason === "" ? import_moderation.DEFAULT_REASON : reason;
  const { notified } = await (0, import_sanctions.timeoutMember)(guild, member, (0, import_sanctions.moderatorOf)(moderator.user), durationMs, given);
  return (0, import_moderationActions.timedOutEmbed)({ guild, target, moderator: moderator.user, reason: given, durationMs, notified });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  assertMenuTarget,
  timeoutForm,
  timeoutFromMenu,
  warnForm,
  warnFromMenu
});
//# sourceMappingURL=memberMenus.util.js.map