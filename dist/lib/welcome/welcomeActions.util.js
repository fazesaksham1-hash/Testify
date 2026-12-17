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
var welcomeActions_util_exports = {};
__export(welcomeActions_util_exports, {
  greetingFor: () => greetingFor
});
module.exports = __toCommonJS(welcomeActions_util_exports);
var import_welcomeCard = require("../canvas/welcomeCard.util.js");
var import_embeds = require("../discord/embeds.util.js");
var import_welcome3 = require("./welcome.util.js");
async function greetingFor(member, config, settings) {
  const message = (0, import_welcome3.fillTemplate)(config.message, {
    mention: `<@${member.id}>`,
    username: member.user.username,
    serverName: member.guild.name,
    memberCount: member.guild.memberCount
  });
  const allowedMentions = { users: [member.id] };
  if (config.style === "text") return { content: message, allowedMentions };
  if (config.style === "embed") {
    return {
      embeds: [
        (0, import_embeds.embed)({
          category: "community",
          title: `Welcome to ${member.guild.name}`,
          description: message,
          thumbnail: member.user.displayAvatarURL({ size: 256 })
        })
      ],
      content: `<@${member.id}>`,
      allowedMentions
    };
  }
  const card = await (0, import_welcomeCard.renderWelcomeCard)({
    displayName: member.displayName,
    avatarUrl: member.user.displayAvatarURL({ extension: "png", size: 256 }),
    serverName: member.guild.name,
    memberCount: member.guild.memberCount,
    background: settings?.background?.data ?? null
  });
  return { content: message, files: [card], allowedMentions };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  greetingFor
});
//# sourceMappingURL=welcomeActions.util.js.map