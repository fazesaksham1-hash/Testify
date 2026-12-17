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
var inviterGreeting_util_exports = {};
__export(inviterGreeting_util_exports, {
  findInviter: () => findInviter,
  greetInviter: () => greetInviter,
  inviterGreeting: () => inviterGreeting,
  pickBotAdd: () => pickBotAdd
});
module.exports = __toCommonJS(inviterGreeting_util_exports);
var import_promises = require("node:timers/promises");
var import_discord = require("discord.js");
var import_constants = require("../../config/constants.js");
var import_instance = require("../../config/instance.js");
var import_brand = require("../../core/brand.js");
var import_errors = require("../../core/errors.js");
var import_blacklistRepository = require("../../database/repositories/blacklistRepository.js");
var import_prefixRepository = require("../../database/repositories/prefixRepository.js");
var import_dashboard = require("./dashboard.util.js");
var import_projectLinks = require("./projectLinks.util.js");
var import_components = require("../discord/components.util.js");
var import_embeds = require("../discord/embeds.util.js");
var import_format = require("../format/format.util.js");
const AUDIT_RETRY_MS = 3e3;
const FRESH_MS = 10 * import_constants.MINUTE_MS;
function pickBotAdd(entries, botId, now) {
  const newest = entries.filter((entry) => entry.targetId === botId && now - entry.createdTimestamp <= FRESH_MS).sort((a, b) => b.createdTimestamp - a.createdTimestamp)[0];
  return newest?.executorId ?? null;
}
async function findInviter(guild, botId, { wait = import_promises.setTimeout, now = Date.now } = {}) {
  const me = guild.members.me;
  if (me?.permissions.has(import_discord.PermissionFlagsBits.ViewAuditLog) === true) {
    for (const delay of [0, AUDIT_RETRY_MS]) {
      if (delay > 0) await wait(delay);
      const logs = await guild.fetchAuditLogs({ type: import_discord.AuditLogEvent.BotAdd, limit: 5 }).catch(() => null);
      const id = logs === null ? null : pickBotAdd([...logs.entries.values()], botId, now());
      const user = id === null ? null : await guild.client.users.fetch(id).catch(() => null);
      if (user !== null) return { user, source: "audit log" };
    }
  }
  if (me?.permissions.has(import_discord.PermissionFlagsBits.ManageGuild) === true) {
    const integrations = await guild.fetchIntegrations().catch(() => null);
    const user = integrations?.find((integration) => integration.account.id === botId)?.user ?? null;
    if (user !== null) return { user, source: "integration" };
  }
  const owner = await guild.fetchOwner().catch(() => null);
  return owner === null ? null : { user: owner.user, source: "owner" };
}
function inviterGreeting(facts) {
  const server = (0, import_format.escapeMarkdown)(facts.server);
  const setUp = facts.setupUrl === null ? "**Set it up** \u2014 every feature has a setup command, and `/help` lists them by category." : "**Set it up** \u2014 the dashboard's setup checklist picks channels for welcomes, logs and more in a few clicks.";
  const lines = [
    "Here's how to get going:",
    "",
    `**See what it can do** \u2014 \`/help\`, or \`${facts.prefix}help\` in any channel.`,
    setUp,
    `**Change the prefix** \u2014 \`/prefix\`, if \`${facts.prefix}\` clashes with another bot.`,
    "",
    `-# You're getting this because you added ${facts.bot} to ${server}.`
  ];
  const buttons = [
    ...facts.setupUrl === null ? [] : [(0, import_components.linkButton)("Set up the server", facts.setupUrl)],
    ...(0, import_projectLinks.projectLinkButtons)()
  ];
  return {
    embeds: [
      (0, import_embeds.embed)({
        category: "info",
        title: `Thanks for adding ${facts.bot} to ${facts.server}`,
        description: lines.join("\n")
      })
    ],
    components: [(0, import_components.row)(...buttons)]
  };
}
async function greetInviter(client, guild, options = {}) {
  const botId = client.user?.id;
  if (botId === void 0 || !(0, import_instance.instanceConfig)().greetInviter) return;
  const found = await findInviter(guild, botId, options);
  if (found === null || found.user.bot) return;
  try {
    if (await (0, import_blacklistRepository.findBlacklistEntry)(found.user.id) !== null) return;
    const dashboard = (0, import_dashboard.dashboardUrl)(client.env);
    const message = inviterGreeting({
      bot: (0, import_brand.botName)(),
      server: guild.name,
      prefix: await (0, import_prefixRepository.getPrefix)(guild.id),
      setupUrl: dashboard === null ? null : `${dashboard}/guilds/${guild.id}`
    });
    await found.user.send(message);
    client.logger.debug({ guildId: guild.id, source: found.source }, "[GUILD] Sent the getting-started message.");
  } catch (error) {
    const closed = error instanceof import_discord.DiscordAPIError && error.code === import_discord.RESTJSONErrorCodes.CannotSendMessagesToThisUser;
    if (closed) {
      client.logger.debug({ guildId: guild.id }, "[GUILD] Whoever added the bot has their direct messages closed.");
    } else {
      client.logger.warn(
        { err: (0, import_errors.toError)(error), guildId: guild.id },
        "[GUILD] Could not send the getting-started message. The bot joined normally."
      );
    }
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  findInviter,
  greetInviter,
  inviterGreeting,
  pickBotAdd
});
//# sourceMappingURL=inviterGreeting.util.js.map