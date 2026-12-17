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
var warnActions_util_exports = {};
__export(warnActions_util_exports, {
  applyWarnStep: () => applyWarnStep,
  expiryLabel: () => expiryLabel,
  issueWarning: () => issueWarning,
  ladderOf: () => ladderOf,
  memberWarningOf: () => memberWarningOf,
  readGuildWarnings: () => readGuildWarnings,
  readWarnLadder: () => readWarnLadder,
  stepLabel: () => stepLabel,
  toGuildWarning: () => toGuildWarning,
  warnProblemText: () => warnProblemText,
  warnedEmbed: () => warnedEmbed,
  warningActionText: () => warningActionText,
  writeWarnLadder: () => writeWarnLadder
});
module.exports = __toCommonJS(warnActions_util_exports);
var import_constants = require("../../config/constants.js");
var import_theme = require("../../config/theme.js");
var import_moderationRepository = require("../../database/repositories/moderationRepository.js");
var import_embeds = require("../discord/embeds.util.js");
var import_format = require("../format/format.util.js");
var import_caseActions = require("./caseActions.util.js");
var import_moderationActions = require("./moderationActions.util.js");
var import_shared = require("@testify/shared");
function ladderOf(record) {
  const steps = (record?.steps ?? []).flatMap((stored) => {
    const parsed = import_shared.warnStep.safeParse(
      stored.minutes === void 0 || stored.minutes === null ? { action: stored.action } : stored
    );
    return parsed.success ? [parsed.data] : [];
  });
  return { steps: steps.slice(0, import_shared.WARN_LIMITS.maxSteps), expireAfterDays: (0, import_shared.expiryOf)(record?.expireAfterDays) };
}
async function readWarnLadder(guildId) {
  return ladderOf(await (0, import_moderationRepository.getWarnLadder)(guildId));
}
async function writeWarnLadder(guildId, steps, userId, expireAfterDays) {
  return ladderOf(await (0, import_moderationRepository.saveWarnLadder)(guildId, steps.slice(0, import_shared.WARN_LIMITS.maxSteps), userId, expireAfterDays));
}
function expiryLabel(expireAfterDays) {
  return expireAfterDays === null ? "Warnings count for ever" : `Warnings stop counting after ${String(expireAfterDays)} days`;
}
function stepLabel(step) {
  switch (step.action) {
    case "warn":
      return "Warning only";
    case "timeout":
      return `Time out for ${(0, import_format.formatDurationLong)(step.minutes * import_constants.MINUTE_MS)}`;
    case "kick":
      return "Kick";
    case "ban":
      return "Ban";
  }
}
function warningActionText(entry) {
  const { step, stepProblem } = (0, import_shared.storedStep)(entry.step, entry.stepProblem);
  if (step === null) return "Warning only";
  return stepProblem === null ? stepLabel(step) : `${stepLabel(step)} (not carried out)`;
}
async function applyWarnStep(guild, user, member, step, reason) {
  if (step === null || step.action === "warn") return null;
  const fitted = (0, import_moderationActions.auditReason)(reason);
  const attempt = (work) => work.then(
    () => null,
    () => "refused"
  );
  if (step.action === "ban") {
    if (member !== null && !member.bannable) return "outranked";
    return attempt(guild.members.ban(user.id, { reason: fitted }));
  }
  if (member === null) return "left";
  if (step.action === "kick") return member.kickable ? attempt(member.kick(fitted)) : "outranked";
  return member.moderatable ? attempt(member.timeout(step.minutes * import_constants.MINUTE_MS, fitted)) : "outranked";
}
const PERMISSION = {
  timeout: "Moderate Members",
  kick: "Kick Members",
  ban: "Ban Members"
};
function warnProblemText(problem, step) {
  if (step.action === "warn") return "";
  switch (problem) {
    case "left":
      return "they are no longer in the server.";
    case "outranked":
      return `their highest role is not below mine, or I lack ${PERMISSION[step.action]}.`;
    case "refused":
      return `Discord refused it. Check that I have ${PERMISSION[step.action]}.`;
  }
}
function consequenceLine(outcome) {
  if (outcome.step === null) return "No punishment is set for warnings here. `/warn punishments` sets them up.";
  if (outcome.problem !== null) {
    return `${stepLabel(outcome.step)} was due, but ${warnProblemText(outcome.problem, outcome.step)}`;
  }
  return outcome.step.action === "warn" ? "Warning only." : `${stepLabel(outcome.step)}: done.`;
}
function warnedEmbed(target, reason, { entry, outcome, notified }) {
  return (0, import_embeds.embed)({
    category: "moderation",
    title: `${import_theme.theme.emoji.warning} Member warned`,
    fields: [
      { name: "User", value: `${target}`, inline: true },
      { name: "Warning ID", value: `\`${entry.warnId}\``, inline: true },
      { name: "Notified", value: notified ? "Yes" : "No", inline: true },
      { name: "Reason", value: reason },
      { name: `Warning ${String(outcome.count)}`, value: consequenceLine(outcome) }
    ]
  });
}
async function issueWarning(options) {
  const { guild, user, member, moderator, reason } = options;
  const ladder = await readWarnLadder(guild.id);
  const { entry, count } = await (0, import_moderationRepository.recordWarning)(
    guild.id,
    user.id,
    user.username,
    moderator,
    reason,
    (0, import_shared.countsSince)(ladder.expireAfterDays)
  );
  const byModerator = { id: moderator.id, name: moderator.tag };
  const recorded = await (0, import_caseActions.recordCase)(guild, { action: "warn", user, moderator: byModerator, reason });
  if (recorded !== null && recorded.number !== null) {
    await (0, import_moderationRepository.setWarningCase)(guild.id, user.id, entry.warnId, recorded.number);
    entry.caseNumber = recorded.number;
  }
  const step = (0, import_shared.stepFor)(ladder.steps, count);
  const notified = options.notify === false ? false : await (0, import_moderationActions.notifyTarget)(
    user,
    (0, import_moderationActions.dmEmbed)({
      action: `warned in ${guild.name}`,
      emoji: import_theme.theme.emoji.warning,
      guild,
      moderator: { username: moderator.tag },
      reason,
      extra: [
        { name: "Warning ID", value: `\`${entry.warnId}\``, inline: true },
        {
          name: ladder.expireAfterDays === null ? "Warnings so far" : `Warnings in the last ${String(ladder.expireAfterDays)} days`,
          value: String(count),
          inline: true
        },
        ...step === null || step.action === "warn" ? [] : [{ name: "Consequence", value: stepLabel(step), inline: true }]
      ]
    })
  );
  const problem = await applyWarnStep(
    guild,
    user,
    member,
    step,
    `${moderator.tag}: ${reason} (warning ${String(count)})`
  );
  if (step !== null && step.action !== "warn" && problem === null) {
    await (0, import_caseActions.recordCase)(guild, {
      action: step.action,
      user,
      moderator: byModerator,
      reason: `Warning ${String(count)}: ${reason}`,
      durationMs: step.action === "timeout" ? step.minutes * import_constants.MINUTE_MS : null
    });
  }
  if (step !== null) {
    await (0, import_moderationRepository.setWarningStep)(guild.id, user.id, entry.warnId, (0, import_shared.stepValue)(step), problem);
    entry.step = (0, import_shared.stepValue)(step);
    entry.stepProblem = problem;
  }
  return { entry, outcome: { count, step, problem }, notified };
}
async function readGuildWarnings(guildId, page, options = {}) {
  const [records, { expireAfterDays }] = await Promise.all([(0, import_moderationRepository.listGuildWarnings)(guildId), readWarnLadder(guildId)]);
  const query = options.query?.trim() ?? "";
  const all = records.filter((record) => query === "" || (0, import_shared.warningMatches)({ userId: record.userId, username: record.userTag }, query)).flatMap(
    (record) => record.warnings.map((warning) => toGuildWarning(record.userId, record.userTag, warning, expireAfterDays))
  ).sort((a, b) => b.at.localeCompare(a.at));
  const perPage = options.perPage ?? import_shared.WARN_LIMITS.perPage;
  const pages = Math.max(1, Math.ceil(all.length / perPage));
  const current = Math.min(page, pages);
  return {
    items: all.slice((current - 1) * perPage, current * perPage),
    total: all.length,
    page: current,
    perPage
  };
}
function memberWarningOf(warning, expireAfterDays) {
  return {
    id: warning.warnId,
    reason: warning.reason,
    byId: warning.executorId,
    byTag: warning.executorTag,
    at: new Date(warning.timestamp).toISOString(),
    edited: (warning.edits ?? []).length > 0,
    ...(0, import_shared.storedStep)(warning.step, warning.stepProblem),
    expired: (0, import_shared.warningExpired)(warning.timestamp, expireAfterDays)
  };
}
function toGuildWarning(userId, username, warning, expireAfterDays) {
  return { ...memberWarningOf(warning, expireAfterDays), userId, username };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  applyWarnStep,
  expiryLabel,
  issueWarning,
  ladderOf,
  memberWarningOf,
  readGuildWarnings,
  readWarnLadder,
  stepLabel,
  toGuildWarning,
  warnProblemText,
  warnedEmbed,
  warningActionText,
  writeWarnLadder
});
//# sourceMappingURL=warnActions.util.js.map