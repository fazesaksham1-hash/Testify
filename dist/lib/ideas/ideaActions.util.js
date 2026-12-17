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
var ideaActions_util_exports = {};
__export(ideaActions_util_exports, {
  applyIdeaSettings: () => applyIdeaSettings,
  decideOnIdea: () => decideOnIdea,
  ideaLink: () => ideaLink,
  readIdeaSettings: () => readIdeaSettings,
  removeIdea: () => removeIdea,
  submitIdea: () => submitIdea,
  toIdeaRow: () => toIdeaRow
});
module.exports = __toCommonJS(ideaActions_util_exports);
var import_errors = require("../../core/errors.js");
var import_ideaRepository = require("../../database/repositories/ideaRepository.js");
var import_channels = require("../discord/channels.util.js");
var import_format = require("../format/format.util.js");
var import_ideaPanel = require("./ideaPanel.util.js");
var import_ideas = require("./ideas.constants.js");
var import_shared = require("@testify/shared");
const NOT_SET_UP = "This server has no idea board yet. A manager can set one up with `/idea settings`.";
async function readIdeaSettings(guild) {
  const [stored, counts] = await Promise.all([(0, import_ideaRepository.getIdeaSettings)(guild.id), (0, import_ideaRepository.countIdeas)(guild.id)]);
  const channelId = stored?.channelId ?? null;
  return {
    enabled: stored?.enabled ?? false,
    channelId,
    canSend: channelId !== null && (0, import_channels.canPostIn)(guild, channelId),
    counts
  };
}
async function applyIdeaSettings(guild, patch, updatedBy) {
  const current = await readIdeaSettings(guild);
  const channelId = patch.channelId === void 0 ? current.channelId : patch.channelId;
  const enabled = patch.enabled ?? current.enabled;
  if (patch.enabled === true && channelId === null) {
    throw new import_errors.UserFacingError("Pick a channel for ideas before turning the board on.");
  }
  if (patch.channelId !== void 0 && patch.channelId !== null && !(0, import_channels.canPostIn)(guild, patch.channelId)) {
    throw new import_errors.UserFacingError("I cannot post in that channel. Pick one I can send messages to.");
  }
  await (0, import_ideaRepository.saveIdeaSettings)(guild.id, { enabled: channelId === null ? false : enabled, channelId }, updatedBy);
  return readIdeaSettings(guild);
}
function ideaText(input) {
  const value = (0, import_shared.sanitiseText)(input);
  if (value === "") throw new import_errors.UserFacingError("Say what your idea is.");
  if (value.length > import_shared.IDEA_LIMITS.maxText) {
    throw new import_errors.UserFacingError(`Keep an idea under ${(0, import_format.formatNumber)(import_shared.IDEA_LIMITS.maxText)} characters.`);
  }
  return value;
}
async function submitIdea(guild, author, input, now = /* @__PURE__ */ new Date()) {
  const text = ideaText(input);
  const settings = await (0, import_ideaRepository.getIdeaSettings)(guild.id);
  if (settings?.enabled !== true || settings.channelId === null) throw new import_errors.UserFacingError(NOT_SET_UP);
  const last = await (0, import_ideaRepository.lastIdeaAt)(guild.id, author.id);
  if (last !== null && now.getTime() - last.getTime() < import_ideas.IDEA_PAUSE_MS) {
    const ready = Math.ceil((last.getTime() + import_ideas.IDEA_PAUSE_MS) / 1e3);
    throw new import_errors.UserFacingError(`You posted an idea a moment ago. You can post another <t:${String(ready)}:R>.`);
  }
  const channel = await guild.channels.fetch(settings.channelId).catch(() => null);
  if (channel?.isSendable() !== true) {
    throw new import_errors.UserFacingError("I cannot post in the idea channel any more. Ask a manager to check `/idea settings`.");
  }
  const idea = await (0, import_ideaRepository.createIdea)({
    guildId: guild.id,
    number: await (0, import_ideaRepository.takeIdeaNumber)(guild.id),
    channelId: settings.channelId,
    authorId: author.id,
    authorName: author.username,
    text
  });
  try {
    const sent = await channel.send((0, import_ideaPanel.ideaPost)(idea));
    await (0, import_ideaRepository.setIdeaMessage)(guild.id, idea.id, sent.id);
    return { ...idea, messageId: sent.id };
  } catch (error) {
    await (0, import_ideaRepository.deleteIdea)(guild.id, idea.id);
    throw error;
  }
}
async function refreshIdeaPost(guild, idea) {
  if (idea.messageId === null) return;
  const channel = await guild.channels.fetch(idea.channelId).catch(() => null);
  if (channel?.isTextBased() !== true) return;
  const message = await channel.messages.fetch(idea.messageId).catch(() => null);
  await message?.edit((0, import_ideaPanel.ideaPost)(idea));
}
function ideaLink(idea) {
  return idea.messageId === null ? null : `https://discord.com/channels/${idea.guildId}/${idea.channelId}/${idea.messageId}`;
}
async function decideOnIdea(client, guild, ideaId, decision, by) {
  const decided = await (0, import_ideaRepository.decideIdea)(guild.id, ideaId, { ...decision, by: by.id, byName: by.name, at: /* @__PURE__ */ new Date() });
  if (decided === null) throw new import_errors.UserFacingError("That idea has been deleted.");
  await refreshIdeaPost(guild, decided);
  if (decided.status !== "open") {
    await client.users.fetch(decided.authorId).then(
      (user) => user.send({ content: (0, import_ideaPanel.decisionText)(decided, guild.name, ideaLink(decided)), allowedMentions: { parse: [] } })
    ).catch(() => {
      client.logger.debug({ guildId: guild.id }, "[IDEAS] Could not tell an idea's author what was decided.");
    });
  }
  return decided;
}
async function removeIdea(guild, ideaId) {
  const removed = await (0, import_ideaRepository.deleteIdea)(guild.id, ideaId);
  if (removed?.messageId === null || removed === null) return removed;
  const channel = await guild.channels.fetch(removed.channelId).catch(() => null);
  if (channel?.isTextBased() === true) await channel.messages.delete(removed.messageId).catch(() => void 0);
  return removed;
}
function toIdeaRow(idea) {
  return {
    id: idea.id,
    number: idea.number,
    authorId: idea.authorId,
    authorName: idea.authorName,
    text: idea.text,
    status: idea.status,
    reason: idea.reason,
    decidedByName: idea.decidedByName,
    decidedAt: idea.decidedAt?.toISOString() ?? null,
    up: idea.upVoters.length,
    down: idea.downVoters.length,
    createdAt: idea.createdAt.toISOString(),
    messageUrl: ideaLink(idea)
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  applyIdeaSettings,
  decideOnIdea,
  ideaLink,
  readIdeaSettings,
  removeIdea,
  submitIdea,
  toIdeaRow
});
//# sourceMappingURL=ideaActions.util.js.map