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
var userCards_util_exports = {};
__export(userCards_util_exports, {
  avatarEmbed: () => avatarEmbed,
  bannerEmbed: () => bannerEmbed,
  userInfoEmbed: () => userInfoEmbed
});
module.exports = __toCommonJS(userCards_util_exports);
var import_embeds = require("../discord/embeds.util.js");
var import_format = require("../format/format.util.js");
const ROLES_SHOWN = 20;
function avatarEmbed(user) {
  const url = user.displayAvatarURL({ size: 1024 });
  return (0, import_embeds.embed)({ category: "info", title: `${user.username}'s avatar`, url, image: url });
}
async function bannerEmbed(user) {
  const fetched = await user.fetch(true);
  const url = fetched.bannerURL({ size: 1024 });
  if (url === null || url === void 0) {
    return (0, import_embeds.embed)({
      category: "info",
      title: `${user.username}'s banner`,
      description: "This user does not have a banner."
    });
  }
  return (0, import_embeds.embed)({ category: "info", title: `${user.username}'s banner`, url, image: url });
}
function when(at) {
  return `${(0, import_format.discordTime)(at, "D")}
-# ${(0, import_format.discordTime)(at, "R")}`;
}
function userInfoEmbed(user, member) {
  const fields = [
    { name: "Username", value: user.username, inline: true },
    { name: "ID", value: `\`${user.id}\``, inline: true },
    { name: "Bot", value: user.bot ? "Yes" : "No", inline: true },
    { name: "Account created", value: when(user.createdAt), inline: true }
  ];
  if (member) {
    const roles = member.roles.cache.filter((role) => role.id !== member.guild.id).sort((a, b) => b.position - a.position).map((role) => role.toString());
    const highest = member.roles.highest;
    fields.push(
      { name: "Joined server", value: member.joinedAt ? when(member.joinedAt) : "Unknown", inline: true },
      { name: "Nickname", value: member.nickname ?? "None", inline: true },
      {
        name: "Highest role",
        value: highest.id === member.guild.id ? "None" : highest.toString(),
        inline: true
      },
      {
        name: `Roles (${String(roles.length)})`,
        value: roles.length === 0 ? "None" : `${roles.slice(0, ROLES_SHOWN).join(" ")}${roles.length > ROLES_SHOWN ? ` and ${String(roles.length - ROLES_SHOWN)} more` : ""}`
      },
      {
        name: "Boosting since",
        value: member.premiumSince ? when(member.premiumSince) : "Not boosting",
        inline: true
      }
    );
  }
  return (0, import_embeds.embed)({
    category: "info",
    title: user.displayName,
    fields,
    thumbnail: user.displayAvatarURL({ size: 512 }),
    footer: `User ID: ${user.id}`
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  avatarEmbed,
  bannerEmbed,
  userInfoEmbed
});
//# sourceMappingURL=userCards.util.js.map