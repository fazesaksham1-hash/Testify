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
var modmailActions_util_exports = {};
__export(modmailActions_util_exports, {
  applyModmailSettings: () => applyModmailSettings,
  clearModmailOffers: () => clearModmailOffers,
  closeModmail: () => closeModmail,
  offerModmail: () => offerModmail,
  readModmailSettings: () => readModmailSettings,
  relayFromMember: () => relayFromMember,
  relayFromStaff: () => relayFromStaff,
  requireModmailAccess: () => requireModmailAccess,
  startConversation: () => startConversation,
  toConversationRow: () => toConversationRow
});
module.exports = __toCommonJS(modmailActions_util_exports);
var import_discord = require("discord.js");
var import_constants = require("../../config/constants.js");
var import_checks = require("../../core/checks.js");
var import_errors = require("../../core/errors.js");
var import_modmailRepository = require("../../database/repositories/modmailRepository.js");
var import_modmail = require("./modmail.constants.js");
var import_modmailPanel = require("./modmailPanel.util.js");
var import_roleReach = require("../roles/roleReach.util.js");
var import_shared = require("@testify/shared");
const SILENT = { allowedMentions: { parse: [] } };
const NEEDED = [
  import_discord.PermissionFlagsBits.ViewChannel,
  import_discord.PermissionFlagsBits.SendMessages,
  import_discord.PermissionFlagsBits.CreatePublicThreads,
  import_discord.PermissionFlagsBits.SendMessagesInThreads,
  import_discord.PermissionFlagsBits.ManageThreads
];
function usableChannel(guild, channel) {
  const me = guild.members.me;
  return channel?.type === import_discord.ChannelType.GuildText && me !== null && channel.permissionsFor(me).has(NEEDED);
}
async function readModmailSettings(guild) {
  const [stored, open] = await Promise.all([(0, import_modmailRepository.getModmailSettings)(guild.id), (0, import_modmailRepository.countOpenConversations)(guild.id)]);
  const channelId = stored?.channelId ?? null;
  return {
    enabled: stored?.enabled ?? false,
    channelId,
    canUse: channelId !== null && usableChannel(guild, guild.channels.cache.get(channelId)),
    pingRoleId: stored?.pingRoleId ?? null,
    anonymous: stored?.anonymous ?? false,
    open
  };
}
async function applyModmailSettings(guild, patch, updatedBy, mentionsEveryRole) {
  const current = await readModmailSettings(guild);
  const channelId = patch.channelId === void 0 ? current.channelId : patch.channelId;
  if (patch.enabled === true && channelId === null) {
    throw new import_errors.UserFacingError("Pick a channel for mod mail before turning it on.");
  }
  if (patch.channelId !== void 0 && patch.channelId !== null) {
    const channel = guild.channels.cache.get(patch.channelId);
    if (channel?.type !== import_discord.ChannelType.GuildText) throw new import_errors.UserFacingError("Pick a text channel for mod mail.");
    if (!usableChannel(guild, channel)) {
      throw new import_errors.UserFacingError(
        "I need to send messages, create public threads and manage threads in that channel. Pick another, or let me."
      );
    }
  }
  if (patch.pingRoleId !== void 0 && patch.pingRoleId !== null) {
    if (patch.pingRoleId === guild.id) throw new import_errors.UserFacingError("Mod mail will not ping everybody. Pick a role.");
    const role = guild.roles.cache.get(patch.pingRoleId);
    if (role === void 0) throw new import_errors.UserFacingError("That role is not in this server.");
    const problem = patch.pingRoleId === current.pingRoleId ? null : (0, import_roleReach.pingProblem)(role, mentionsEveryRole);
    if (problem !== null) throw new import_errors.UserFacingError(problem);
  }
  const changes = {
    enabled: channelId === null ? false : patch.enabled ?? current.enabled,
    channelId,
    ...patch.pingRoleId === void 0 ? {} : { pingRoleId: patch.pingRoleId },
    ...patch.anonymous === void 0 ? {} : { anonymous: patch.anonymous }
  };
  await (0, import_modmailRepository.saveModmailSettings)(guild.id, changes, updatedBy);
  return readModmailSettings(guild);
}
async function requireModmailAccess(client, userId, guildId) {
  const refused = await (0, import_checks.checkOpenControl)(client, { userId, guildId }, import_modmail.MODMAIL_COMMAND);
  if (refused !== null) throw new import_errors.UserFacingError((0, import_checks.refusalText)(refused));
}
async function startConversation(client, guild, user, firstMessage) {
  await requireModmailAccess(client, user.id, guild.id);
  const settings = await (0, import_modmailRepository.getModmailSettings)(guild.id);
  if (settings?.enabled !== true || settings.channelId === null) {
    throw new import_errors.UserFacingError(`**${guild.name}** does not take mod mail.`);
  }
  if (await guild.members.fetch(user.id).catch(() => null) === null) {
    throw new import_errors.UserFacingError(`You are not in **${guild.name}**.`);
  }
  const channel = guild.channels.cache.get(settings.channelId);
  if (!usableChannel(guild, channel)) {
    throw new import_errors.UserFacingError(`**${guild.name}**'s mod mail cannot take messages right now. Try again later.`);
  }
  const claimed = await (0, import_modmailRepository.claimConversation)({ guildId: guild.id, userId: user.id, username: user.username });
  if (claimed === null) {
    const open = await (0, import_modmailRepository.openConversationOf)(user.id);
    const where = client.guilds.cache.get(open?.guildId ?? "")?.name ?? "another server";
    throw new import_errors.UserFacingError(
      `You already have a conversation open with the staff of **${where}**. Close it first, from the message I sent you.`
    );
  }
  let threadId = null;
  try {
    const thread = await channel.threads.create({
      name: (0, import_modmailPanel.threadName)(user.username),
      autoArchiveDuration: import_discord.ThreadAutoArchiveDuration.OneWeek,
      type: import_discord.ChannelType.PublicThread,
      reason: "Mod mail"
    });
    threadId = thread.id;
    await (0, import_modmailRepository.setConversationThread)(guild.id, claimed.id, thread.id);
    const ping = settings.pingRoleId;
    await thread.send({
      ...(0, import_modmailPanel.openingPost)(claimed, firstMessage, ping),
      allowedMentions: ping === null ? { parse: [] } : { roles: [ping] }
    });
  } catch (error) {
    if (threadId !== null) await guild.channels.delete(threadId).catch(() => void 0);
    await (0, import_modmailRepository.dropConversation)(guild.id, claimed.id);
    client.logger.warn({ err: (0, import_errors.toError)(error), guildId: guild.id }, "[MODMAIL] Could not open a thread for mod mail.");
    throw new import_errors.UserFacingError("I could not open a thread for that. Try again later.");
  }
  const told = await user.send((0, import_modmailPanel.openedNotice)(guild.name, claimed.id, user.id)).then(
    () => true,
    () => false
  );
  return { conversation: { ...claimed, threadId }, told };
}
async function relay(target, header, message) {
  const attachments = [...message.attachments.values()].slice(0, 10);
  const chunks = (0, import_shared.messageChunks)(message.content === "" ? header : `${header}
${message.content}`);
  const last = chunks.pop() ?? header;
  for (const chunk of chunks) await target.send({ content: chunk, ...SILENT });
  if (attachments.length === 0) {
    await target.send({ content: last, ...SILENT });
    return;
  }
  const files = attachments.map((file) => ({ attachment: file.url, name: file.name }));
  await target.send({ content: last, files, ...SILENT }).catch(async () => {
    const links = attachments.map((file) => file.url).join("\n");
    await target.send({ content: (0, import_shared.messageChunks)(`${last}
${links}`)[0] ?? last, ...SILENT });
  });
}
const THREAD_GONE = /* @__PURE__ */ new Set([import_discord.RESTJSONErrorCodes.UnknownChannel, import_discord.RESTJSONErrorCodes.MissingAccess]);
async function relayFromMember(client, conversation, message) {
  const refused = await (0, import_checks.checkOpenControl)(
    client,
    { userId: conversation.userId, guildId: conversation.guildId },
    import_modmail.MODMAIL_COMMAND
  );
  if (refused !== null) {
    await message.reply({ content: (0, import_checks.refusalText)(refused), ...SILENT });
    return;
  }
  const notNow = () => message.reply({ content: "\u26A0\uFE0F I could not pass that on. Try again in a moment.", ...SILENT });
  if (conversation.threadId === null) {
    await notNow();
    return;
  }
  const guild = client.guilds.cache.get(conversation.guildId);
  const thread = guild === void 0 ? null : await guild.channels.fetch(conversation.threadId).catch((error) => {
    if (error instanceof import_discord.DiscordAPIError && THREAD_GONE.has(Number(error.code))) return null;
    client.logger.debug(
      { err: (0, import_errors.toError)(error), guildId: guild.id },
      "[MODMAIL] Could not fetch a conversation's thread."
    );
    return void 0;
  });
  if (thread === void 0) {
    await notNow();
    return;
  }
  if (thread?.isThread() !== true || thread.locked === true) {
    await (0, import_modmailRepository.closeConversation)(conversation.guildId, conversation.id, null);
    await message.reply({
      content: "\u{1F4EC} That conversation was closed by the server's staff. Write to me again to start a new one.",
      ...SILENT
    });
    return;
  }
  try {
    await relay(thread, `**${message.author.username}**`, message);
  } catch (error) {
    client.logger.warn(
      { err: (0, import_errors.toError)(error), guildId: conversation.guildId },
      "[MODMAIL] A message could not be passed to staff. Check the bot can send messages in threads there."
    );
    await notNow();
    return;
  }
  await (0, import_modmailRepository.noteMessage)(conversation.id, true);
  await message.react("\u2705").catch(() => void 0);
}
async function relayFromStaff(client, conversation, message, settings) {
  if (message.content.startsWith(import_shared.MODMAIL_NOTE_PREFIX)) return;
  const header = (0, import_modmailPanel.staffSignature)(
    message.guild.name,
    message.member?.displayName ?? message.author.username,
    settings.anonymous
  );
  try {
    const user = await client.users.fetch(conversation.userId);
    await relay(user, header, message);
    await (0, import_modmailRepository.noteMessage)(conversation.id, false);
    await message.react("\u2705").catch(() => void 0);
  } catch (error) {
    client.logger.debug(
      { err: (0, import_errors.toError)(error), guildId: message.guild.id },
      "[MODMAIL] A reply could not be delivered."
    );
    await message.reply({
      content: "\u26A0\uFE0F I could not deliver that: they have closed their direct messages, or no longer share a server with me.",
      ...SILENT
    });
  }
}
async function closeModmail(client, guildId, conversationId, by, side) {
  const closed = await (0, import_modmailRepository.closeConversation)(guildId, conversationId, by.id);
  if (closed === null) throw new import_errors.UserFacingError("That conversation is already closed.");
  const guild = client.guilds.cache.get(guildId);
  const thread = guild === void 0 || closed.threadId === null ? null : await guild.channels.fetch(closed.threadId).catch(() => null);
  if (thread?.isThread() === true) {
    const line = side === "member" ? "\u{1F512} They closed the conversation." : `\u{1F512} Closed by ${by.name}.`;
    await thread.send({ content: line, ...SILENT }).catch(() => void 0);
    await thread.edit({ locked: true, archived: true }).catch(() => void 0);
  }
  if (side === "staff") {
    await client.users.fetch(closed.userId).then(
      (user) => user.send({
        content: `\u{1F4EC} Your conversation with the staff of **${guild?.name ?? "that server"}** is closed. Write to me again to start a new one.`,
        ...SILENT
      })
    ).catch(() => void 0);
  }
  return closed;
}
const offered = /* @__PURE__ */ new Map();
async function sharedServers(client, userId) {
  const guilds = (await (0, import_modmailRepository.modmailGuildIds)()).flatMap((id) => {
    const guild = client.guilds.cache.get(id);
    return guild === void 0 ? [] : [guild];
  });
  const cached = guilds.filter((guild) => guild.members.cache.has(userId));
  const asked = guilds.filter((guild) => !guild.members.cache.has(userId)).slice(0, import_shared.MODMAIL_LIMITS.maxServersOffered);
  const fetched = await Promise.all(
    asked.map(async (guild) => await guild.members.fetch(userId).catch(() => null) === null ? null : guild)
  );
  return [...cached, ...fetched.filter((guild) => guild !== null)].slice(0, import_shared.MODMAIL_LIMITS.maxServersOffered).map((guild) => ({ id: guild.id, name: guild.name }));
}
async function offerModmail(client, message) {
  const userId = message.author.id;
  const last = offered.get(userId);
  if (last !== void 0 && Date.now() - last < import_shared.MODMAIL_LIMITS.offerEveryMinutes * import_constants.MINUTE_MS) return false;
  const servers = await sharedServers(client, userId);
  if (servers.length === 0) return false;
  if (offered.size > 1e4) offered.clear();
  offered.set(userId, Date.now());
  await message.reply({ ...(0, import_modmailPanel.offerPanel)(servers, userId), allowedMentions: { repliedUser: false } });
  return true;
}
function clearModmailOffers() {
  offered.clear();
}
function threadLink(conversation) {
  return conversation.threadId === null ? null : `https://discord.com/channels/${conversation.guildId}/${conversation.threadId}`;
}
function toConversationRow(conversation) {
  return {
    id: conversation.id,
    userId: conversation.userId,
    username: conversation.username,
    threadUrl: threadLink(conversation),
    openedAt: conversation.createdAt.toISOString(),
    lastMessageAt: conversation.lastMessageAt.toISOString(),
    waiting: conversation.waiting
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  applyModmailSettings,
  clearModmailOffers,
  closeModmail,
  offerModmail,
  readModmailSettings,
  relayFromMember,
  relayFromStaff,
  requireModmailAccess,
  startConversation,
  toConversationRow
});
//# sourceMappingURL=modmailActions.util.js.map