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
var accountActions_util_exports = {};
__export(accountActions_util_exports, {
  eraseAccount: () => eraseAccount
});
module.exports = __toCommonJS(accountActions_util_exports);
var import_errors = require("../../core/errors.js");
var import_logRing = require("../../core/logRing.js");
var import_accountRepository = require("../../database/repositories/accountRepository.js");
var import_afkRepository = require("../../database/repositories/afkRepository.js");
var import_logRepository = require("../../database/repositories/logRepository.js");
var import_giveaways = require("../giveaways/giveaways.util.js");
var import_activity = require("../info/activity.util.js");
var import_noticeActions = require("../notices/noticeActions.util.js");
var import_shared = require("@testify/shared");
async function eraseAccount(client, userId) {
  import_activity.activity.forget(userId);
  (0, import_noticeActions.forgetNoticeHint)(userId);
  import_logRing.logRing.forget(userId);
  (0, import_giveaways.forgetInGiveaways)(userId, import_shared.DELETED_USER_ID);
  const [posts] = await Promise.all([
    (0, import_accountRepository.eraseUserData)(userId),
    (0, import_logRepository.forgetInLogs)(userId),
    client.shardlens?.forgetUser(userId)
  ]);
  (0, import_afkRepository.clearAfkCache)();
  await Promise.all(
    posts.map(async ({ channelId, messageId }) => {
      try {
        const channel = await client.channels.fetch(channelId);
        if (channel?.isTextBased()) await channel.messages.delete(messageId);
      } catch (error) {
        client.logger.debug({ err: (0, import_errors.toError)(error) }, "[ACCOUNT] A post of theirs could not be taken down.");
      }
    })
  );
  client.logger.info("[ACCOUNT] Deleted the data one person asked the bot to forget.");
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  eraseAccount
});
//# sourceMappingURL=accountActions.util.js.map