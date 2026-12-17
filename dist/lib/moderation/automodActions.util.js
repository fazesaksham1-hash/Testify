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
var automodActions_util_exports = {};
__export(automodActions_util_exports, {
  canManageAutomod: () => canManageAutomod,
  changeRule: () => changeRule,
  createAutomodRule: () => createAutomodRule,
  listAutomodRules: () => listAutomodRules,
  toRuleSummary: () => toRuleSummary
});
module.exports = __toCommonJS(automodActions_util_exports);
var import_discord = require("discord.js");
const TRIGGER_PRESET = /* @__PURE__ */ new Map([
  [import_discord.AutoModerationRuleTriggerType.KeywordPreset, "flagged-words"],
  [import_discord.AutoModerationRuleTriggerType.Spam, "spam"],
  [import_discord.AutoModerationRuleTriggerType.MentionSpam, "mention-spam"],
  [import_discord.AutoModerationRuleTriggerType.Keyword, "keyword"]
]);
const TRIGGER_LABEL = /* @__PURE__ */ new Map([
  [import_discord.AutoModerationRuleTriggerType.KeywordPreset, "Discord's word lists"],
  [import_discord.AutoModerationRuleTriggerType.Spam, "Spam"],
  [import_discord.AutoModerationRuleTriggerType.MentionSpam, "Mention spam"],
  [import_discord.AutoModerationRuleTriggerType.Keyword, "A word you chose"],
  [import_discord.AutoModerationRuleTriggerType.MemberProfile, "A member's profile"]
]);
const ACTION = {
  [import_discord.AutoModerationActionType.BlockMessage]: "block",
  [import_discord.AutoModerationActionType.SendAlertMessage]: "alert",
  [import_discord.AutoModerationActionType.Timeout]: "timeout"
};
function canManageAutomod(guild) {
  return guild.members.me?.permissions.has(import_discord.PermissionFlagsBits.ManageGuild) === true;
}
function toRuleSummary(rule, botId) {
  return {
    id: rule.id,
    name: rule.name,
    enabled: rule.enabled,
    preset: TRIGGER_PRESET.get(rule.triggerType) ?? null,
    trigger: TRIGGER_LABEL.get(rule.triggerType) ?? "Something else",
    actions: [...new Set(rule.actions.map((action) => ACTION[action.type] ?? "other"))],
    fromBot: rule.creatorId === botId
  };
}
async function changeRule(write) {
  try {
    await write();
    return { outcome: "done" };
  } catch (error) {
    if (!(error instanceof import_discord.DiscordAPIError)) throw error;
    if (error.status === 404) return { outcome: "gone" };
    if (error.status >= 500) return { outcome: "unavailable", status: error.status };
    return { outcome: "refused", status: error.status, code: error.code, message: error.message };
  }
}
async function listAutomodRules(guild, botId) {
  const rules = await guild.autoModerationRules.fetch();
  return [...rules.values()].map((rule) => toRuleSummary(rule, botId)).sort((a, b) => a.name.localeCompare(b.name));
}
async function createAutomodRule(guild, input, reason) {
  const block = {
    type: import_discord.AutoModerationActionType.BlockMessage,
    metadata: { customMessage: "That message was blocked by AutoMod." }
  };
  const base = { enabled: true, eventType: import_discord.AutoModerationRuleEventType.MessageSend, actions: [block], reason };
  switch (input.preset) {
    case "flagged-words":
      return guild.autoModerationRules.create({
        ...base,
        name: "Blocked words",
        triggerType: import_discord.AutoModerationRuleTriggerType.KeywordPreset,
        triggerMetadata: {
          presets: [
            import_discord.AutoModerationRuleKeywordPresetType.Profanity,
            import_discord.AutoModerationRuleKeywordPresetType.SexualContent,
            import_discord.AutoModerationRuleKeywordPresetType.Slurs
          ]
        }
      });
    case "spam":
      return guild.autoModerationRules.create({
        ...base,
        name: "Block spam",
        triggerType: import_discord.AutoModerationRuleTriggerType.Spam
      });
    case "mention-spam":
      return guild.autoModerationRules.create({
        ...base,
        name: "Mention spam",
        triggerType: import_discord.AutoModerationRuleTriggerType.MentionSpam,
        triggerMetadata: { mentionTotalLimit: input.limit }
      });
    case "keyword":
      return guild.autoModerationRules.create({
        ...base,
        name: `Blocked: ${input.word}`,
        triggerType: import_discord.AutoModerationRuleTriggerType.Keyword,
        triggerMetadata: { keywordFilter: [input.word] }
      });
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  canManageAutomod,
  changeRule,
  createAutomodRule,
  listAutomodRules,
  toRuleSummary
});
//# sourceMappingURL=automodActions.util.js.map