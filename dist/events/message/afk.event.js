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
var afk_event_exports = {};
__export(afk_event_exports, {
  default: () => afk_event_default
});
module.exports = __toCommonJS(afk_event_exports);
var import_constants = require("../../config/constants.js");
var import_message = require("../../core/message.js");
var import_prefix = require("../../core/prefix.js");
var import_afkRepository = require("../../database/repositories/afkRepository.js");
var import_prefixRepository = require("../../database/repositories/prefixRepository.js");
var import_afk = require("../../lib/afk/index.js");
var import_discord2 = require("../../lib/discord/index.js");
async function setsAway(message, client) {
  const parsed = (0, import_prefix.parseMessage)(message.content, await (0, import_prefixRepository.getPrefix)(message.guildId), client.user?.id ?? "");
  if (parsed === null) return false;
  return (client.aliases.get(parsed.name) ?? parsed.name) === import_afk.AFK_COMMAND;
}
var afk_event_default = (0, import_message.defineMessageHandler)({
  name: "afk",
  order: 2,
  async run(message, client) {
    if (!message.inGuild()) return;
    if (!await setsAway(message, client)) {
      const cleared = await (0, import_afkRepository.clearAfk)(message.guildId, message.author.id);
      if (cleared !== null) {
        await (0, import_discord2.replyTemporarily)(client, message, (0, import_afk.welcomeBack)(cleared), import_constants.AFK.noticeShowsMs, true);
      }
    }
    const mentioned = new Map(
      [...message.mentions.users].filter(([id, user]) => !user.bot && id !== message.author.id)
    );
    const replied = message.mentions.repliedUser;
    if (replied !== null && !replied.bot && replied.id !== message.author.id) mentioned.set(replied.id, replied);
    if (mentioned.size === 0) return;
    const away = new Map(
      (await (0, import_afkRepository.findAway)(message.guildId, [...mentioned.keys()])).filter((record) => (0, import_afk.shouldTell)(message.guildId, message.channelId, record.userId)).map((record) => [record.userId, record])
    );
    if (away.size === 0) return;
    const members = [...mentioned.values()].flatMap((user) => {
      const record = away.get(user.id);
      if (record === void 0) return [];
      const name = message.guild.members.cache.get(user.id)?.displayName ?? user.username;
      return [{ name, note: record.note, since: record.updatedAt }];
    });
    await (0, import_discord2.replyTemporarily)(client, message, (0, import_afk.awayNotice)(members), import_constants.AFK.noticeShowsMs, true);
  }
});
//# sourceMappingURL=afk.event.js.map