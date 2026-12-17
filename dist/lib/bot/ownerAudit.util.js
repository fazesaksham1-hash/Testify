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
var ownerAudit_util_exports = {};
__export(ownerAudit_util_exports, {
  AttemptThrottle: () => AttemptThrottle,
  OWNER_AUDIT_LIMITS: () => OWNER_AUDIT_LIMITS,
  evalLogMessage: () => evalLogMessage,
  ownerLogChannel: () => ownerLogChannel,
  reportEval: () => reportEval,
  reportOwnerAttempt: () => reportOwnerAttempt
});
module.exports = __toCommonJS(ownerAudit_util_exports);
var import_discord = require("discord.js");
var import_constants = require("../../config/constants.js");
var import_theme = require("../../config/theme.js");
var import_command = require("../../core/command.js");
var import_logChannel = require("./logChannel.util.js");
var import_logFields = require("./logFields.util.js");
var import_embeds = require("../discord/embeds.util.js");
var import_format = require("../format/format.util.js");
const OWNER_AUDIT_LIMITS = {
  /** One post per person per command in this window; the next says how many were held back. */
  postGapMs: import_constants.MINUTE_MS,
  /** People remembered by the throttle before the oldest is forgotten. */
  remembered: 500,
  /** Code longer than this goes up as a file rather than into the embed. */
  inlineCode: 3800
};
function ownerLogChannel(client) {
  return client.env.CHANNEL_EVAL_LOG ?? client.env.CHANNEL_ERROR_LOG;
}
class AttemptThrottle {
  #seen = /* @__PURE__ */ new Map();
  /** Null when this attempt is inside the gap; otherwise how many were held back since the last post. */
  admit(key, now) {
    const last = this.#seen.get(key);
    if (last !== void 0 && now - last.at < OWNER_AUDIT_LIMITS.postGapMs) {
      last.held += 1;
      return null;
    }
    this.#seen.delete(key);
    this.#seen.set(key, { at: now, held: 0 });
    if (this.#seen.size > OWNER_AUDIT_LIMITS.remembered) {
      const oldest = this.#seen.keys().next().value;
      if (oldest !== void 0) this.#seen.delete(oldest);
    }
    return last?.held ?? 0;
  }
}
const attempts = new AttemptThrottle();
function commandName(input, command) {
  const subcommand = (0, import_command.chosenSubcommand)(input, command);
  return subcommand === null ? command.name : `${command.name} ${subcommand}`;
}
function codeBlock(code, max) {
  return `\`\`\`js
${(0, import_format.truncate)(code.replaceAll("```", "`\u200B``"), max)}
\`\`\``;
}
function whoAndWhere(input) {
  return [{ name: "User", value: (0, import_logFields.loggedUserText)((0, import_logFields.loggedUser)(input.user)), inline: true }, ...(0, import_logFields.placeFields)(input)];
}
function ownerAttemptEmbed(input, command, held) {
  const user = (0, import_logFields.loggedUser)(input.user);
  const given = (0, import_command.givenOptions)(input, command);
  const tried = given.map(({ name, value }) => `**${name}**
${codeBlock(value ?? "(not logged)", 1e3)}`).join("\n").slice(0, OWNER_AUDIT_LIMITS.inlineCode);
  const fields = whoAndWhere(input);
  if (held > 0) {
    fields.push({ name: "Held back", value: `${String(held)} more tries in the minute before this`, inline: false });
  }
  return (0, import_embeds.embed)({
    colour: import_theme.theme.colours.severe,
    author: (0, import_logFields.logAuthor)(user),
    title: `\u{1F6A8} Owner-only command refused \xB7 /${commandName(input, command)}`,
    description: `Somebody who is not in \`DISCORD_OWNER_IDS\` tried to run it. Nothing ran.${tried === "" ? "" : `

${tried}`}`,
    fields,
    thumbnail: user.avatarUrl,
    footer: `User ID ${user.id}`
  });
}
async function reportOwnerAttempt(client, input, command, throttle = attempts) {
  client.logger.warn(
    {
      command: commandName(input, command),
      userId: input.user.id,
      username: input.user.username,
      guildId: input.guildId,
      options: (0, import_command.givenOptions)(input, command)
    },
    "[OWNER_COMMAND] Somebody who is not an owner tried an owner-only command. It was refused and nothing ran."
  );
  const held = throttle.admit(`${input.user.id}:${command.name}`, Date.now());
  const channelId = ownerLogChannel(client);
  if (held === null || channelId === void 0) return;
  await (0, import_logChannel.postToLogChannel)(client, channelId, {
    embeds: [ownerAttemptEmbed(input, command, held)],
    allowedMentions: { parse: [] }
  });
}
function evalLogMessage(input, record) {
  const user = (0, import_logFields.loggedUser)(input.user);
  const long = record.code.length > OWNER_AUDIT_LIMITS.inlineCode;
  const built = (0, import_embeds.embed)({
    colour: record.failed ? import_theme.theme.colours.error : import_theme.theme.colours.success,
    author: (0, import_logFields.logAuthor)(user),
    title: `\u{1F9EA} /eval ${record.failed ? "threw" : "ran"}`,
    description: long ? `The code is ${String(record.code.length)} characters long, so it is attached in full.` : codeBlock(record.code, OWNER_AUDIT_LIMITS.inlineCode),
    fields: [
      ...whoAndWhere(input),
      { name: "Result", value: record.failed ? "Threw" : "Returned", inline: true },
      { name: "Took", value: `${record.elapsedMs.toFixed(2)} ms`, inline: true },
      { name: "Output", value: codeBlock(record.output, 1e3), inline: false }
    ],
    thumbnail: user.avatarUrl,
    footer: `User ID ${user.id}`
  });
  return {
    embeds: [built],
    ...long ? { files: [new import_discord.AttachmentBuilder(Buffer.from(record.code), { name: "eval.js" })] } : {},
    allowedMentions: { parse: [] }
  };
}
async function reportEval(client, input, record) {
  client.logger.warn(
    { userId: input.user.id, guildId: input.guildId, code: record.code, failed: record.failed },
    "[EVAL] The owner ran /eval."
  );
  const channelId = ownerLogChannel(client);
  if (channelId !== void 0) await (0, import_logChannel.postToLogChannel)(client, channelId, evalLogMessage(input, record));
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AttemptThrottle,
  OWNER_AUDIT_LIMITS,
  evalLogMessage,
  ownerLogChannel,
  reportEval,
  reportOwnerAttempt
});
//# sourceMappingURL=ownerAudit.util.js.map