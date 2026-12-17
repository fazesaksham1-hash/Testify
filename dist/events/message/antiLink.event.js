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
var antiLink_event_exports = {};
__export(antiLink_event_exports, {
  default: () => antiLink_event_default
});
module.exports = __toCommonJS(antiLink_event_exports);
var import_discord = require("discord.js");
var import_brand = require("../../core/brand.js");
var import_message = require("../../core/message.js");
var import_antiLinkRepository = require("../../database/repositories/antiLinkRepository.js");
var import_bot = require("../../lib/bot/index.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_moderation = require("../../lib/moderation/index.js");
var antiLink_event_default = (0, import_message.defineMessageHandler)({
  name: "antiLink",
  // Ahead of the prefix commands, which stop the chain, so a command cannot carry a link past the filter.
  order: 9,
  async run(message, client) {
    if (!message.guild || !message.member) return;
    if (!(0, import_moderation.containsLink)(message.content)) return;
    const settings = await (0, import_antiLinkRepository.getAntiLink)(message.guild.id);
    if (!settings) return;
    const bypass = Object.hasOwn(import_discord.PermissionsBitField.Flags, settings.bypassPermission) ? import_discord.PermissionsBitField.Flags[settings.bypassPermission] : null;
    if (bypass !== null && message.member.permissions.has(bypass)) return;
    const deleted = await message.delete().then(
      () => true,
      () => false
    );
    if (deleted) (0, import_bot.recordAction)(client, "link_deleted", message.guild.id);
    await (0, import_moderation.issueWarning)({
      guild: message.guild,
      user: message.author,
      member: message.member,
      moderator: { id: client.user?.id ?? "0", tag: (0, import_brand.botName)() },
      reason: "Posted a forbidden link",
      notify: false
    });
    if (!message.channel.isSendable()) return true;
    const notice = await message.channel.send({
      embeds: [
        (0, import_discord2.embed)({
          category: "moderation",
          title: "Link removed",
          description: `${message.author}, links are not allowed in **${message.guild.name}**.`,
          footer: (0, import_discord2.cleanupFooter)()
        })
      ]
    });
    client.timers.after(`tidy:${notice.id}`, import_discord2.TIDY_AFTER_MS, async () => {
      await notice.delete().catch(() => null);
    });
    return true;
  }
});
//# sourceMappingURL=antiLink.event.js.map