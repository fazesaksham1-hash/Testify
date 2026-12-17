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
var settingsRecord_util_exports = {};
__export(settingsRecord_util_exports, {
  describeChange: () => describeChange,
  recordingChanges: () => recordingChanges,
  recordsSettings: () => recordsSettings
});
module.exports = __toCommonJS(settingsRecord_util_exports);
var import_errors = require("../../core/errors.js");
var import_language = require("../../core/language.js");
var import_dashboardAuditRepository = require("../../database/repositories/dashboardAuditRepository.js");
var import_format = require("../format/format.util.js");
var import_settingsReaders = require("./settingsReaders.util.js");
var import_shared = require("@testify/shared");
const SWITCHES = {
  enabled: (on, noun) => `Turned ${noun} ${on ? "on" : "off"}`,
  frozen: (on, noun) => `${on ? "Froze" : "Unfroze"} ${noun}`
};
const WORDS = {
  "welcome.update": {
    noun: "welcome messages",
    fields: { channelId: "channel", message: "message", style: "style" }
  },
  "goodbye.update": {
    noun: "goodbye messages",
    fields: { channelId: "channel", message: "message", style: "style" }
  },
  "birthdays.update": { noun: "birthday posts", fields: { channelId: "channel", message: "message" } },
  "levelling.update": {
    noun: "levelling",
    fields: { announce: "announcements", stackRewards: "reward stacking", levelUpChannelId: "level-up channel" }
  },
  "starboard.update": {
    noun: "the starboard",
    fields: { channelId: "channel", threshold: "stars needed", selfStar: "own stars" }
  },
  "ideas.update": { noun: "the idea board", fields: { channelId: "channel" } },
  "temp-voice.update": {
    noun: "join to create",
    fields: {
      lobbyChannelId: "lobby",
      categoryId: "category",
      nameTemplate: "channel name",
      userLimit: "people per channel"
    }
  },
  "raid.update": {
    noun: "raid protection",
    fields: {
      alertChannelId: "alert channel",
      pingRoleId: "role pinged",
      minAccountAgeMinutes: "minimum account age",
      spikeJoins: "joins for a spike",
      spikeMinutes: "minutes for a spike"
    }
  },
  "cases.settings": { noun: "moderation cases", fields: { logChannelId: "log channel" } },
  "verification.update": {
    noun: "verification",
    fields: { channelId: "channel", roleId: "role", message: "message" }
  },
  "music.update": { noun: "the music system", fields: { djRoleIds: "DJ roles" } },
  "treasure.update": {
    noun: "treasure drops",
    fields: {
      minMessages: "fewest messages",
      maxMessages: "most messages",
      minAmount: "smallest drop",
      maxAmount: "largest drop",
      cooldownMs: "cooldown"
    }
  },
  "lottery.update": {
    noun: "the lottery",
    fields: {
      entryFee: "ticket price",
      basePrizePool: "starting pot",
      maxWinners: "winners",
      frequency: "draw schedule",
      announcementChannelId: "announcement channel"
    }
  },
  "settings.prefix": { noun: "prefix commands", fields: { prefix: "prefix" } },
  "settings.anti-link": { noun: "link filtering", fields: { bypassPermission: "bypass permission" } },
  "settings.auto-roles": { noun: "roles on join", fields: { roleIds: "roles" } },
  "settings.counting": { noun: "counting", fields: { channelId: "channel", maxCount: "target" } },
  "settings.voice-stats": {
    noun: "member count channels",
    fields: { memberChannelId: "member channel", botChannelId: "bot channel" }
  }
};
function describeChange(action, before, after) {
  const words = WORDS[action];
  const fields = import_shared.RESTORABLE[action].fields;
  const changed = fields.filter(
    (field) => Object.hasOwn(before, field) && Object.hasOwn(after, field) && !(0, import_shared.sameValue)(before[field], after[field])
  );
  if (changed.length === 0) return null;
  const parts = [];
  for (const [field, phrase] of Object.entries(SWITCHES)) {
    if (changed.includes(field)) parts.push(phrase(after[field] === true, words.noun));
  }
  const named = changed.filter((field) => !Object.hasOwn(SWITCHES, field)).map((field) => words.fields[field] ?? field);
  if (named.length > 0) {
    parts.push(`${parts.length > 0 ? "changed" : "Changed"} the ${(0, import_language.allOf)("en", named)} for ${words.noun}`);
  }
  return (0, import_format.capitalise)(parts.join(", "));
}
async function readEach(guild, actions) {
  return Promise.all(
    actions.map(async (action) => {
      try {
        return await import_settingsReaders.SETTING_READERS[action](guild);
      } catch {
        return void 0;
      }
    })
  );
}
function recordingChanges(actions, run) {
  return async (interaction, ...rest) => {
    const guild = interaction.guild;
    if (guild === null) return run(interaction, ...rest);
    const before = await readEach(guild, actions);
    try {
      await run(interaction, ...rest);
    } finally {
      await recordAfter(guild, interaction.user, actions, before);
    }
  };
}
function wrapRuns(actions, definition) {
  const runs = definition;
  const wrapped = { ...runs };
  if (typeof runs.run === "function") wrapped.run = recordingChanges(actions, runs.run.bind(definition));
  if (runs.subcommands !== void 0) wrapped.subcommands = runs.subcommands.map((sub) => wrapRuns(actions, sub));
  return wrapped;
}
function recordsSettings(actions, definition) {
  return wrapRuns(actions, definition);
}
async function recordAfter(guild, user, actions, before) {
  try {
    const after = await readEach(guild, actions);
    await Promise.all(
      actions.map(async (action, index) => {
        if (before[index] === void 0 || after[index] === void 0) return;
        const was = (0, import_shared.restorableFields)(action, before[index]);
        const now = (0, import_shared.restorableFields)(action, after[index]);
        const summary = describeChange(action, was, now);
        if (summary === null) return;
        await (0, import_dashboardAuditRepository.recordAudit)({
          actorId: user.id,
          actorTag: user.username,
          guildId: guild.id,
          action,
          summary,
          before: was,
          after: now,
          source: "command"
        });
      })
    );
  } catch (error) {
    guild.client.logger.error(
      { err: (0, import_errors.toError)(error), guildId: guild.id },
      "[SETTINGS] A change made in Discord could not be recorded. The change itself went through."
    );
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  describeChange,
  recordingChanges,
  recordsSettings
});
//# sourceMappingURL=settingsRecord.util.js.map