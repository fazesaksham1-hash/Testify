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
var setupChecklist_util_exports = {};
__export(setupChecklist_util_exports, {
  privateLogChannel: () => privateLogChannel,
  readSetupChecklist: () => readSetupChecklist,
  runSetupStep: () => runSetupStep,
  welcomeChannel: () => welcomeChannel
});
module.exports = __toCommonJS(setupChecklist_util_exports);
var import_discord = require("discord.js");
var import_errors = require("../../core/errors.js");
var import_auditLogRepository = require("../../database/repositories/auditLogRepository.js");
var import_levelRepository = require("../../database/repositories/levelRepository.js");
var import_welcomeRepository = require("../../database/repositories/welcomeRepository.js");
var import_channels = require("../discord/channels.util.js");
var import_levelling = require("../levelling/levelling.util.js");
var import_shared = require("@testify/shared");
const WELCOME_NAMES = [/welcome/i, /general/i, /lobby/i, /chat/i];
const LOG_NAME = /log|audit/i;
function postable(guild, actor) {
  return [...guild.channels.cache.values()].filter((channel) => channel.type === import_discord.ChannelType.GuildText).filter((channel) => (0, import_channels.canPostInChannel)(guild, channel)).filter(
    (channel) => actor.isOwner || (actor.member?.permissionsIn(channel).has([import_discord.PermissionFlagsBits.ViewChannel, import_discord.PermissionFlagsBits.SendMessages]) ?? false)
  ).sort((a, b) => a.rawPosition - b.rawPosition);
}
function welcomeChannel(guild, actor) {
  const candidates = postable(guild, actor);
  const system = candidates.find((channel) => channel.id === guild.systemChannelId);
  if (system !== void 0) return system;
  for (const name of WELCOME_NAMES) {
    const named = candidates.find((channel) => name.test(channel.name));
    if (named !== void 0) return named;
  }
  return candidates[0] ?? null;
}
function privateLogChannel(guild, actor) {
  return postable(guild, actor).find(
    (channel) => LOG_NAME.test(channel.name) && !channel.permissionsFor(guild.roles.everyone).has(import_discord.PermissionFlagsBits.ViewChannel)
  ) ?? null;
}
function canCreate(guild, actor) {
  if (guild.members.me?.permissions.has(import_discord.PermissionFlagsBits.ManageChannels) !== true) return "bot_cannot_create";
  if (!actor.isOwner && actor.member?.permissions.has(import_discord.PermissionFlagsBits.ManageChannels) !== true) {
    return "you_cannot_create";
  }
  return null;
}
function state(step, done, rest = {}) {
  return { step, done, channelId: null, channelName: null, createsChannel: false, blocker: null, ...rest };
}
async function readSetupChecklist(guild, actor, off = import_shared.NONE_OFF) {
  const [levels, welcome, audit] = await Promise.all([
    (0, import_levelRepository.getLevelSettings)(guild.id),
    (0, import_welcomeRepository.getWelcome)(guild.id),
    (0, import_auditLogRepository.getAuditLogConfig)(guild.id)
  ]);
  const greeting = welcomeChannel(guild, actor);
  const reused = privateLogChannel(guild, actor);
  const blocked = reused === null ? canCreate(guild, actor) : null;
  return {
    steps: [
      ...off.has("levelling") ? [] : [state("levelling", (0, import_levelling.normaliseSettings)(levels).enabled)],
      state("welcome", (welcome?.channelId ?? null) !== null, {
        channelId: greeting?.id ?? null,
        channelName: greeting?.name ?? null,
        blocker: greeting === null ? "no_channel" : null
      }),
      state("audit-log", audit !== null && audit.enabledLogs.length > 0, {
        channelId: reused?.id ?? null,
        channelName: reused?.name ?? import_shared.AUDIT_LOG_CHANNEL_NAME,
        createsChannel: reused === null,
        blocker: blocked
      })
    ]
  };
}
const BLOCKED = {
  no_channel: "There is no channel both of us can post in. Pick one on the feature's own screen.",
  bot_cannot_create: "I need the Manage Channels permission to make a private log channel. Pick one instead.",
  you_cannot_create: "Making a channel needs the Manage Channels permission. Pick an existing channel instead."
};
async function createLogChannel(guild, actor) {
  const me = guild.members.me;
  if (me === null) throw new import_errors.UserFacingError("I am not fully connected to this server yet. Try again in a moment.");
  const overwrites = [
    { id: guild.roles.everyone.id, deny: [import_discord.PermissionFlagsBits.ViewChannel] },
    {
      id: me.id,
      allow: [
        import_discord.PermissionFlagsBits.ViewChannel,
        import_discord.PermissionFlagsBits.SendMessages,
        import_discord.PermissionFlagsBits.EmbedLinks,
        import_discord.PermissionFlagsBits.AttachFiles
      ]
    }
  ];
  if (actor.member !== void 0) {
    overwrites.push({ id: actor.member.id, allow: [import_discord.PermissionFlagsBits.ViewChannel] });
  }
  try {
    return await guild.channels.create({
      name: import_shared.AUDIT_LOG_CHANNEL_NAME,
      type: import_discord.ChannelType.GuildText,
      permissionOverwrites: overwrites,
      reason: "Audit log set up from the dashboard"
    });
  } catch (error) {
    if (error instanceof import_discord.DiscordAPIError && error.code === import_discord.RESTJSONErrorCodes.MissingPermissions) {
      throw new import_errors.UserFacingError(BLOCKED.bot_cannot_create);
    }
    throw error;
  }
}
async function runSetupStep(guild, actor, step, off = import_shared.NONE_OFF) {
  const before = (await readSetupChecklist(guild, actor, off)).steps.find((candidate) => candidate.step === step);
  if (before === void 0 || before.done) throw new import_errors.UserFacingError("That is already set up.");
  if (before.blocker !== null) throw new import_errors.UserFacingError(BLOCKED[before.blocker]);
  let channelId = null;
  if (step === "levelling") {
    await (0, import_levelRepository.saveLevelSettings)(guild.id, { isDisabled: false });
  } else if (step === "welcome") {
    channelId = before.channelId;
    if (channelId === null) throw new import_errors.UserFacingError(BLOCKED.no_channel);
    await (0, import_welcomeRepository.saveWelcome)(guild.id, { channelId, message: import_shared.DEFAULT_WELCOME_MESSAGE, style: "card" });
  } else {
    channelId = before.channelId ?? (await createLogChannel(guild, actor)).id;
    await (0, import_auditLogRepository.setAuditLogConfig)(guild.id, channelId, (0, import_shared.collapseEnabled)([...import_shared.AUDIT_EVENTS]));
  }
  return { checklist: await readSetupChecklist(guild, actor, off), channelId };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  privateLogChannel,
  readSetupChecklist,
  runSetupStep,
  welcomeChannel
});
//# sourceMappingURL=setupChecklist.util.js.map