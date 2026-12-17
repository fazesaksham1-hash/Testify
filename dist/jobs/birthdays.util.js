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
var birthdays_util_exports = {};
__export(birthdays_util_exports, {
  announceBirthdays: () => announceBirthdays
});
module.exports = __toCommonJS(birthdays_util_exports);
var import_errors = require("../core/errors.js");
var import_birthdayRepository = require("../database/repositories/birthdayRepository.js");
var import_birthdays = require("../lib/birthdays/index.js");
var import_bot = require("../lib/bot/index.js");
async function announceBirthdays(client, now = /* @__PURE__ */ new Date()) {
  const year = now.getUTCFullYear();
  const settingsOf = /* @__PURE__ */ new Map();
  for (const birthday of await (0, import_birthdayRepository.birthdaysDue)((0, import_birthdays.birthdaysOn)(now), year)) {
    if (!settingsOf.has(birthday.guildId))
      settingsOf.set(birthday.guildId, await (0, import_birthdayRepository.getBirthdaySettings)(birthday.guildId));
    const settings = settingsOf.get(birthday.guildId);
    if (settings?.enabled !== true) continue;
    if (!await (0, import_birthdayRepository.claimBirthday)(birthday.guildId, birthday.userId, year)) continue;
    const where = { guildId: birthday.guildId };
    try {
      const outcome = await (0, import_birthdays.postBirthday)(client, birthday, settings);
      if (outcome === "sent") (0, import_bot.recordAction)(client, "birthday_post", birthday.guildId);
      if (outcome === "gone") await (0, import_birthdayRepository.forgetBirthday)(birthday.guildId, birthday.userId);
      if (outcome === "unreachable") {
        await (0, import_birthdayRepository.releaseBirthday)(birthday.guildId, birthday.userId, year);
        client.logger.debug(
          where,
          "[BIRTHDAYS] A birthday could not be posted, because the bot cannot post in the channel."
        );
      }
    } catch (error) {
      await (0, import_birthdayRepository.releaseBirthday)(birthday.guildId, birthday.userId, year);
      client.logger.warn(
        { ...where, err: (0, import_errors.toError)(error) },
        "[BIRTHDAYS] A birthday could not be posted. It will be tried again within the hour."
      );
    }
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  announceBirthdays
});
//# sourceMappingURL=birthdays.util.js.map