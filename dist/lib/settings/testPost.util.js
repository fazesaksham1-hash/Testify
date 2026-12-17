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
var testPost_util_exports = {};
__export(testPost_util_exports, {
  sendTestPost: () => sendTestPost,
  testPostMessage: () => testPostMessage
});
module.exports = __toCommonJS(testPost_util_exports);
var import_discord = require("discord.js");
var import_strings = require("../../config/strings.js");
var import_welcomeRepository = require("../../database/repositories/welcomeRepository.js");
var import_birthdayActions = require("../birthdays/birthdayActions.util.js");
var import_announcements = require("../moderation/announcements.util.js");
var import_goodbyeActions = require("../welcome/goodbyeActions.util.js");
var import_welcomeActions = require("../welcome/welcomeActions.util.js");
async function testPostMessage(test, member) {
  const built = await realPost(test, member);
  return { ...built, allowedMentions: { parse: [] } };
}
async function realPost(test, member) {
  switch (test.kind) {
    case "greeting":
      return (0, import_welcomeActions.greetingFor)(member, { message: test.message, style: test.style }, await (0, import_welcomeRepository.getWelcome)(member.guild.id));
    case "goodbye":
      return (0, import_goodbyeActions.farewellFor)(member, { message: test.message, style: test.style });
    case "birthday":
      return (0, import_birthdayActions.birthdayPost)({ id: member.id, username: member.user.username }, member.guild, test);
    case "announcement":
      return (0, import_announcements.announcementMessage)({
        style: test.style,
        title: test.title,
        message: test.message,
        colour: test.colour,
        mentions: "none",
        by: { name: member.displayName, avatarUrl: member.displayAvatarURL() }
      });
    case "plain":
      return { content: test.message };
  }
}
async function sendTestPost(test, member) {
  const message = await testPostMessage(test, member);
  try {
    await member.send({
      content: import_strings.strings.testPost.note(import_strings.strings.testPost.what[test.kind], member.guild.name),
      allowedMentions: { parse: [] }
    });
    await member.send(message);
    return "sent";
  } catch (error) {
    if (error instanceof import_discord.DiscordAPIError && error.code === import_discord.RESTJSONErrorCodes.CannotSendMessagesToThisUser) {
      return "closed";
    }
    throw error;
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  sendTestPost,
  testPostMessage
});
//# sourceMappingURL=testPost.util.js.map