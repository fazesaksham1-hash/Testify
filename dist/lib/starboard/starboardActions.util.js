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
var starboardActions_util_exports = {};
__export(starboardActions_util_exports, {
  addToStarboard: () => addToStarboard,
  applyStarboardSettings: () => applyStarboardSettings,
  handleStarChange: () => handleStarChange,
  handleStarredDelete: () => handleStarredDelete,
  parseThreshold: () => parseThreshold,
  readStarboardSettings: () => readStarboardSettings
});
module.exports = __toCommonJS(starboardActions_util_exports);
var import_discord = require("discord.js");
var import_constants = require("../../config/constants.js");
var import_errors = require("../../core/errors.js");
var import_starboardRepository = require("../../database/repositories/starboardRepository.js");
var import_shardlens = require("../bot/shardlens.util.js");
var import_channels = require("../discord/channels.util.js");
var import_starboard = require("./starboard.constants.js");
var import_starboardPanel = require("./starboardPanel.util.js");
var import_shared = require("@testify/shared");
async function readStarboardSettings(guild) {
  const [stored, posts] = await Promise.all([(0, import_starboardRepository.getStarboardSettings)(guild.id), (0, import_starboardRepository.countStarPosts)(guild.id)]);
  const channelId = stored?.channelId ?? null;
  return {
    enabled: stored?.enabled ?? false,
    channelId,
    threshold: stored?.threshold ?? import_shared.STARBOARD_LIMITS.defaultThreshold,
    selfStar: stored?.selfStar ?? false,
    canSend: channelId !== null && (0, import_channels.canPostIn)(guild, channelId),
    posts
  };
}
async function applyStarboardSettings(guild, patch, updatedBy) {
  const current = await readStarboardSettings(guild);
  const channelId = patch.channelId === void 0 ? current.channelId : patch.channelId;
  if (patch.enabled === true && channelId === null) {
    throw new import_errors.UserFacingError("Pick a channel for the starboard before turning it on.");
  }
  if (patch.channelId !== void 0 && patch.channelId !== null && !(0, import_channels.canPostIn)(guild, patch.channelId)) {
    throw new import_errors.UserFacingError("I cannot post in that channel. Pick one I can send messages to.");
  }
  await (0, import_starboardRepository.saveStarboardSettings)(
    guild.id,
    {
      enabled: channelId === null ? false : patch.enabled ?? current.enabled,
      channelId,
      threshold: patch.threshold ?? current.threshold,
      selfStar: patch.selfStar ?? current.selfStar
    },
    updatedBy
  );
  return readStarboardSettings(guild);
}
function parseThreshold(input) {
  const value = Number(input.trim());
  const { minThreshold, maxThreshold } = import_shared.STARBOARD_LIMITS;
  if (!Number.isInteger(value) || value < minThreshold || value > maxThreshold) {
    throw new import_errors.UserFacingError(`Pick a whole number of stars from ${String(minThreshold)} to ${String(maxThreshold)}.`);
  }
  return value;
}
function starred(message) {
  const image = message.attachments.find((attachment) => attachment.contentType?.startsWith("image/") === true)?.url ?? message.embeds.find((entry) => entry.image !== null || entry.thumbnail !== null)?.image?.url ?? message.embeds.find((entry) => entry.thumbnail !== null)?.thumbnail?.url ?? null;
  return {
    guildId: message.guildId,
    channelId: message.channelId,
    channelName: message.channel.name,
    messageId: message.id,
    authorName: message.member?.displayName ?? message.author.username,
    authorAvatar: message.author.displayAvatarURL({ size: 128 }),
    content: message.content,
    imageUrl: image
  };
}
async function countStars(reaction, authorId, selfStar) {
  if (reaction.count > import_starboard.VOTER_PAGE) return { stars: reaction.count, ownStar: false };
  const normal = await reaction.users.fetch({ limit: import_starboard.VOTER_PAGE });
  const all = normal.size < reaction.count ? normal.concat(await reaction.users.fetch({ limit: import_starboard.VOTER_PAGE, type: import_discord.ReactionType.Burst })) : normal;
  const voters = [...all.values()];
  return {
    stars: (0, import_starboardPanel.starsFrom)(voters, authorId, selfStar),
    ownStar: !selfStar && voters.some((voter) => voter.id === authorId)
  };
}
const NO_ACCESS = /* @__PURE__ */ new Set([import_discord.RESTJSONErrorCodes.MissingAccess, import_discord.RESTJSONErrorCodes.MissingPermissions]);
function lacksAccess(error) {
  return error instanceof import_discord.DiscordAPIError && NO_ACCESS.has(Number(error.code));
}
const STALE_CLAIM_MS = import_constants.MINUTE_MS;
async function updateRepost(guild, post, stars) {
  const updated = await (0, import_starboardRepository.recordStars)(guild.id, post.messageId, stars);
  const boardChannelId = updated?.boardChannelId ?? null;
  const boardMessageId = updated?.boardMessageId ?? null;
  if (boardChannelId === null || boardMessageId === null) return;
  const board = await guild.channels.fetch(boardChannelId).catch(() => null);
  if (board?.isTextBased() !== true) return;
  await board.messages.edit(boardMessageId, { content: (0, import_starboardPanel.starLine)(stars, post.channelId) }).catch(async (error) => {
    if (error instanceof import_discord.DiscordAPIError && error.code === import_discord.RESTJSONErrorCodes.UnknownMessage) {
      await (0, import_starboardRepository.markStarPostRemoved)(guild.id, post.messageId);
    }
  });
}
async function handleStarChange(client, partial) {
  if (client.paused || partial.emoji.name !== import_shared.STARBOARD_EMOJI) return;
  const guild = partial.message.guild;
  if (guild === null) return;
  const where = { guildId: guild.id, channelId: partial.message.channelId, messageId: partial.message.id };
  const trace = (reason) => {
    client.logger.debug(where, `[STARBOARD] ${reason}`);
  };
  const settings = await (0, import_starboardRepository.getStarboardSettings)(guild.id);
  if (settings?.enabled !== true || settings.channelId === null) return trace("The starboard is off in this server.");
  if (partial.message.channelId === settings.channelId) return trace("A \u2B50 on the board itself does not count.");
  const unreadable = (error) => {
    if (lacksAccess(error)) {
      client.logger.warn(
        where,
        "[STARBOARD] I cannot read a starred message. Give me View Channel and Read Message History in its channel."
      );
    } else {
      client.logger.debug({ ...where, err: (0, import_errors.toError)(error) }, "[STARBOARD] A starred message was gone.");
    }
    return null;
  };
  const reaction = partial.partial ? await partial.fetch().catch(unreadable) : partial;
  if (reaction === null) return;
  const message = reaction.message.partial ? await reaction.message.fetch().catch(unreadable) : reaction.message;
  if (message?.inGuild() !== true || message.system) return;
  const board = await guild.channels.fetch(settings.channelId).catch(() => null);
  if ((0, import_channels.ageRestricted)(message.channel) && !(0, import_channels.ageRestricted)(board))
    return trace("A \u2B50 in an age-restricted channel does not reach a board that is not one.");
  let existing = await (0, import_starboardRepository.findStarPost)(guild.id, message.id);
  if (existing?.removed === true) return trace("A moderator took this message's repost down, so it stays off.");
  if (existing?.boardMessageId === null && await (0, import_starboardRepository.releaseStaleClaim)(guild.id, message.id, new Date(Date.now() - STALE_CLAIM_MS))) {
    existing = null;
  }
  if (existing === null && reaction.count < settings.threshold) {
    return trace(`It has ${String(reaction.count)} of the ${String(settings.threshold)} \u2B50 it needs.`);
  }
  const { stars, ownStar } = await countStars(reaction, message.author.id, settings.selfStar);
  if (existing !== null) {
    await updateRepost(guild, existing, stars);
    return;
  }
  if (stars < settings.threshold) {
    return trace(
      ownStar ? `The author's own \u2B50 does not count here, which leaves ${String(stars)} of the ${String(settings.threshold)} it needs.` : `It has ${String(stars)} of the ${String(settings.threshold)} \u2B50 it needs.`
    );
  }
  const { post, created } = await (0, import_starboardRepository.claimStarPost)({
    guildId: guild.id,
    messageId: message.id,
    channelId: message.channelId,
    authorId: message.author.id,
    stars
  });
  if (!created) {
    await updateRepost(guild, post, stars);
    return;
  }
  if (board?.isSendable() !== true) {
    await (0, import_starboardRepository.deleteStarPost)(guild.id, message.id);
    client.logger.warn(where, "[STARBOARD] The board's channel is gone. Pick another with /starboard.");
    return;
  }
  const sent = await board.send((0, import_starboardPanel.starboardPost)(starred(message), stars)).catch(async (error) => {
    await (0, import_starboardRepository.deleteStarPost)(guild.id, message.id);
    if (!lacksAccess(error)) throw error;
    client.logger.warn(
      { ...where, boardId: board.id },
      "[STARBOARD] I cannot post on the board. Give me View Channel, Send Messages and Embed Links in its channel."
    );
    return null;
  });
  if (sent === null) return;
  await (0, import_starboardRepository.setBoardMessage)(guild.id, message.id, { channelId: board.id, messageId: sent.id });
  (0, import_shardlens.recordAction)(client, "star_post", guild.id);
  trace(`Reposted it with ${String(stars)} \u2B50.`);
  const latest = await (0, import_starboardRepository.findStarPost)(guild.id, message.id);
  if (latest !== null && latest.stars !== stars)
    await sent.edit({ content: (0, import_starboardPanel.starLine)(latest.stars, message.channelId) });
}
async function handleStarredDelete(guild, messageId) {
  const original = await (0, import_starboardRepository.deleteStarPost)(guild.id, messageId);
  if (original !== null) {
    if (original.boardChannelId === null || original.boardMessageId === null) return;
    const board = await guild.channels.fetch(original.boardChannelId).catch(() => null);
    if (board?.isTextBased() === true) await board.messages.delete(original.boardMessageId).catch(() => void 0);
    return;
  }
  const repost = await (0, import_starboardRepository.findStarPostByBoardMessage)(guild.id, messageId);
  if (repost !== null) await (0, import_starboardRepository.markStarPostRemoved)(guild.id, repost.messageId);
}
async function addToStarboard(message) {
  const guild = message.guild;
  const settings = await (0, import_starboardRepository.getStarboardSettings)(guild.id);
  if (settings?.enabled !== true || settings.channelId === null) {
    throw new import_errors.UserFacingError("The starboard is off in this server. Turn it on with `/starboard`.");
  }
  if (message.channelId === settings.channelId) throw new import_errors.UserFacingError("That message is on the board already.");
  if (message.system) throw new import_errors.UserFacingError("Discord's own messages cannot go on the board.");
  const board = await guild.channels.fetch(settings.channelId).catch(() => null);
  if (board?.isSendable() !== true) {
    throw new import_errors.UserFacingError("The board's channel is gone. Pick another with `/starboard`.");
  }
  if ((0, import_channels.ageRestricted)(message.channel) && !(0, import_channels.ageRestricted)(board)) {
    throw new import_errors.UserFacingError("A message from an age-restricted channel cannot go on a board that is not one.");
  }
  const existing = await (0, import_starboardRepository.findStarPost)(guild.id, message.id);
  if (existing?.removed === true) {
    await (0, import_starboardRepository.deleteStarPost)(guild.id, message.id);
  } else if (existing !== null) {
    const stale = existing.boardMessageId === null && await (0, import_starboardRepository.releaseStaleClaim)(guild.id, message.id, new Date(Date.now() - STALE_CLAIM_MS));
    if (!stale) throw new import_errors.UserFacingError("That message is on the board already.");
  }
  const stars = message.reactions.cache.get(import_shared.STARBOARD_EMOJI)?.count ?? 0;
  const { created } = await (0, import_starboardRepository.claimStarPost)({
    guildId: guild.id,
    messageId: message.id,
    channelId: message.channelId,
    authorId: message.author.id,
    stars
  });
  if (!created) throw new import_errors.UserFacingError("That message is on the board already.");
  const sent = await board.send((0, import_starboardPanel.starboardPost)(starred(message), stars)).catch(async (error) => {
    await (0, import_starboardRepository.deleteStarPost)(guild.id, message.id);
    if (lacksAccess(error)) {
      throw new import_errors.UserFacingError(
        "I cannot post on the board. Give me View Channel, Send Messages and Embed Links there."
      );
    }
    throw error;
  });
  await (0, import_starboardRepository.setBoardMessage)(guild.id, message.id, { channelId: board.id, messageId: sent.id });
  return { channelId: board.id, messageId: sent.id };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  addToStarboard,
  applyStarboardSettings,
  handleStarChange,
  handleStarredDelete,
  parseThreshold,
  readStarboardSettings
});
//# sourceMappingURL=starboardActions.util.js.map