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
var checks_exports = {};
__export(checks_exports, {
  OWNER_ONLY_REFUSAL: () => OWNER_ONLY_REFUSAL,
  checkCasinoPlay: () => checkCasinoPlay,
  checkCommand: () => checkCommand,
  checkContextMenu: () => checkContextMenu,
  checkMusicControl: () => checkMusicControl,
  checkOpenControl: () => checkOpenControl,
  clearCooldowns: () => clearCooldowns,
  refusalText: () => refusalText,
  runChecks: () => runChecks
});
module.exports = __toCommonJS(checks_exports);
var import_discord = require("discord.js");
var import_theme = require("../config/theme.js");
var import_brand = require("./brand.js");
var import_command = require("./command.js");
var import_errors = require("./errors.js");
var import_language = require("./language.js");
var import_blacklistRepository = require("../database/repositories/blacklistRepository.js");
var import_commandToggleRepository = require("../database/repositories/commandToggleRepository.js");
var import_musicSettingsRepository = require("../database/repositories/musicSettingsRepository.js");
var import_ownerAudit = require("../lib/bot/ownerAudit.util.js");
var import_owners = require("../lib/bot/owners.util.js");
var import_casino = require("../lib/casino/casino.constants.js");
var import_casinoSettings = require("../lib/casino/casinoSettings.util.js");
var import_channels = require("../lib/discord/channels.util.js");
var import_music = require("../lib/music/music.constants.js");
var import_musicSettings = require("../lib/music/musicSettings.util.js");
var import_shared = require("@testify/shared");
function refusalText(refusal) {
  if (typeof refusal === "string") return refusal;
  const fields = (refusal.fields ?? []).map((field) => `**${field.name}:** ${field.value}`);
  return [`**${refusal.title}**`, refusal.message, ...fields].join("\n");
}
const OWNER_ONLY_REFUSAL = (0, import_language.say)("en", "ownerOnly");
const cooldowns = /* @__PURE__ */ new Map();
const OPEN_TO_THE_BLACKLISTED = /* @__PURE__ */ new Set(["delete-my-data"]);
async function runChecks(interaction, command, client) {
  return (await checkCommand(interaction, command, client))?.failure ?? null;
}
const refused = (reason, failure) => failure === null ? null : { failure, reason };
async function checkCommand(interaction, command, client) {
  const language = (0, import_language.readerLanguage)(interaction);
  if (command.ownerOnly === true && !client.isOwner(interaction.user.id)) {
    await (0, import_ownerAudit.reportOwnerAttempt)(client, interaction, command);
    return refused("owner_only", (0, import_language.say)(language, "ownerOnly"));
  }
  if (client.paused) return refused("paused", pausedRefusal(language));
  const blacklisted = await (0, import_blacklistRepository.findBlacklistEntry)(interaction.user.id);
  if (blacklisted && !OPEN_TO_THE_BLACKLISTED.has(command.name)) {
    return refused("blacklisted", blacklistRefusal(blacklisted, await ownerNames(client), language));
  }
  const switchedOff = await checkSwitchedOff(command.name, interaction.guildId, language);
  if (switchedOff !== null) return switchedOff;
  const subcommand = subcommandRun(interaction, command);
  if (subcommand === void 0) {
    const names = (0, import_command.subcommandsOf)(command).map((sub) => `\`${sub.name}\``);
    return refused("no_subcommand", (0, import_language.say)(language, "pickSubcommand", { subcommands: (0, import_language.eitherOf)(language, names) }));
  }
  const musicOff = await checkMusicSystem(interaction, command, subcommand);
  if (musicOff !== null) return refused("music", musicOff);
  const casinoClosed = await checkCasino(interaction, command, subcommand);
  if (casinoClosed !== null) return refused("casino", casinoClosed);
  if (command.guildOnly && !interaction.guild) {
    return refused("guild_only", (0, import_language.say)(language, "guildOnly"));
  }
  if (command.nsfw) {
    if (!(0, import_channels.ageRestricted)(interaction.channel)) return refused("nsfw_only", (0, import_language.say)(language, "nsfwOnly"));
  }
  const member = interaction.member;
  const needed = [...command.permissions ?? [], ...subcommand?.permissions ?? []];
  if (needed.length > 0 && member !== null) {
    const missing = (interaction.memberPermissions ?? permissionsOf(member)).missing(new import_discord.PermissionsBitField(needed));
    if (missing.length > 0) {
      return refused("you_lack", lacking(language, "youNeed", missing));
    }
  }
  if (command.botPermissions?.length && interaction.guild?.members.me) {
    const missing = interaction.guild.members.me.permissions.missing(new import_discord.PermissionsBitField(command.botPermissions));
    if (missing.length > 0) {
      return refused("bot_lacks", lacking(language, "iNeed", missing));
    }
  }
  return refused("cooldown", checkCooldown(interaction, command, client, language));
}
function lacking(language, who, missing) {
  return (0, import_language.say)(language, who, { permissions: (0, import_language.permissionList)(language, missing) });
}
async function ownerNames(client) {
  return (await (0, import_owners.ownerContacts)(client)).map((owner) => owner.name);
}
function blacklistRefusal(entry, owners = [], language = "en") {
  const since = Math.floor(new Date(entry.createdAt).getTime() / 1e3);
  const names = (0, import_language.eitherOf)(
    language,
    owners.map((name) => `**${name}**`)
  );
  const ask = owners.length === 0 ? (0, import_language.say)(language, "askOwner") : (0, import_language.say)(language, owners.length === 1 ? "askOne" : "askMany", { names });
  const bot = (0, import_brand.botName)();
  return {
    title: `\u{1F6AB} ${(0, import_language.say)(language, "blockedTitle", { bot })}`,
    message: (0, import_language.say)(language, "blocked", { bot }),
    fields: [
      {
        name: (0, import_language.say)(language, "blockedReason"),
        value: entry.reason.trim() === "" ? (0, import_language.say)(language, "blockedNoReason") : entry.reason.slice(0, 1e3)
      },
      {
        name: (0, import_language.say)(language, "blockedSince"),
        value: Number.isFinite(since) ? `<t:${String(since)}:D> (<t:${String(since)}:R>)` : (0, import_language.say)(language, "blockedUnknown")
      },
      {
        name: (0, import_language.say)(language, "blockedMistake"),
        value: `${ask}${(0, import_language.say)(language, "sentenceGap")}${(0, import_language.say)(language, "askOnly")}`
      }
    ],
    tone: "error"
  };
}
function pausedRefusal(language) {
  return (0, import_language.say)(language, "paused", { bot: (0, import_brand.botName)() });
}
async function checkOpenControl(client, who, command) {
  const language = (0, import_language.readerLanguage)(who);
  if (client.paused) return pausedRefusal(language);
  const blacklisted = await (0, import_blacklistRepository.findBlacklistEntry)(who.userId);
  if (blacklisted) return blacklistRefusal(blacklisted, await ownerNames(client), language);
  return (await checkSwitchedOff(command, who.guildId, language))?.failure ?? null;
}
async function checkContextMenu(client, interaction, menu) {
  const who = { userId: interaction.user.id, guildId: interaction.guildId, locale: interaction.locale ?? null };
  const refused2 = await checkOpenControl(client, who, menu.switchedBy);
  if (refused2 !== null) return refused2;
  const language = (0, import_language.readerLanguage)(who);
  const missing = interaction.memberPermissions.missing(new import_discord.PermissionsBitField(menu.permissions ?? []));
  if (missing.length > 0) return lacking(language, "youNeed", missing);
  const botMissing = interaction.appPermissions.missing(new import_discord.PermissionsBitField(menu.botPermissions ?? []));
  return botMissing.length > 0 ? lacking(language, "iNeed", botMissing) : null;
}
async function checkMusicControl(client, who) {
  const refused2 = await checkOpenControl(client, who, "play");
  if (refused2 !== null) return refused2;
  return musicGate(who.guildId, who.member);
}
async function checkCasinoPlay(client, who, game) {
  const refused2 = await checkOpenControl(client, who, import_casino.CASINO_COMMAND);
  if (refused2 !== null) return refused2;
  return (0, import_casinoSettings.casinoRefusal)(await (0, import_casinoSettings.readCasinoSettings)(who.guildId), game);
}
async function checkSwitchedOff(name, guildId, language) {
  if ((0, import_shared.isAlwaysEnabled)(name)) return null;
  if ((await (0, import_commandToggleRepository.disabledGlobally)()).includes(name)) {
    return refused("off_everywhere", {
      title: `${import_theme.theme.emoji.maintenance} ${(0, import_language.say)(language, "maintenanceTitle")}`,
      message: (0, import_language.say)(language, "maintenance", { name })
    });
  }
  if (guildId !== null && (await (0, import_commandToggleRepository.disabledInGuild)(guildId)).includes(name)) {
    return refused("off_here", (0, import_language.say)(language, "offHere"));
  }
  return null;
}
function subcommandRun(interaction, command) {
  if (command.subcommands === void 0) return null;
  let chosen;
  try {
    chosen = interaction.options.getSubcommand(false);
  } catch (error) {
    if (error instanceof import_errors.UserFacingError) return void 0;
    throw error;
  }
  return command.subcommands.find((subcommand) => subcommand.name === chosen) ?? null;
}
function permissionsOf(member) {
  return typeof member.permissions === "string" ? new import_discord.PermissionsBitField(BigInt(member.permissions)) : new import_discord.PermissionsBitField(member.permissions);
}
function roleIdsOf(member) {
  if (member === null) return [];
  if (Array.isArray(member.roles)) return member.roles;
  return [...member.roles.cache.keys()];
}
async function musicGate(guildId, member) {
  const settings = (0, import_musicSettings.normaliseMusicSettings)(await (0, import_musicSettingsRepository.getMusicSettings)(guildId));
  return (0, import_musicSettings.musicRefusal)(settings, {
    roleIds: roleIdsOf(member),
    manager: member !== null && permissionsOf(member).has(import_discord.PermissionFlagsBits.ManageGuild)
  });
}
async function checkMusicSystem(interaction, command, subcommand) {
  if (command.category !== "music" || interaction.guildId === null) return null;
  if (subcommand?.name === import_music.MUSIC_SYSTEM_SUBCOMMAND) return null;
  return musicGate(interaction.guildId, interaction.member);
}
async function checkCasino(interaction, command, subcommand) {
  if (command.name !== import_casino.CASINO_COMMAND || interaction.guildId === null) return null;
  const chosen = subcommand?.name ?? null;
  if (chosen === import_casino.CASINO_SETTINGS_SUBCOMMAND || chosen === import_casino.CASINO_STATS_SUBCOMMAND) return null;
  return (0, import_casinoSettings.casinoRefusal)(
    await (0, import_casinoSettings.readCasinoSettings)(interaction.guildId),
    chosen !== null && (0, import_shared.isCasinoGame)(chosen) ? chosen : null
  );
}
function checkCooldown(interaction, command, client, language) {
  if (!command.cooldown || client.isOwner(interaction.user.id)) return null;
  const key = `${interaction.guildId ?? "dm"}:${command.name}:${interaction.user.id}`;
  const now = Date.now();
  const readyAt = cooldowns.get(key) ?? 0;
  if (readyAt > now) return (0, import_language.say)(language, "cooldown", { time: (0, import_language.durationIn)(language, readyAt - now) });
  cooldowns.set(key, now + command.cooldown);
  if (cooldowns.size > 5e3) {
    for (const [entry, expiry] of cooldowns) if (expiry <= now) cooldowns.delete(entry);
  }
  return null;
}
function clearCooldowns() {
  cooldowns.clear();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  OWNER_ONLY_REFUSAL,
  checkCasinoPlay,
  checkCommand,
  checkContextMenu,
  checkMusicControl,
  checkOpenControl,
  clearCooldowns,
  refusalText,
  runChecks
});
//# sourceMappingURL=checks.js.map