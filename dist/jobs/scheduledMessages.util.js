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
var scheduledMessages_util_exports = {};
__export(scheduledMessages_util_exports, {
  postDueSchedules: () => postDueSchedules
});
module.exports = __toCommonJS(scheduledMessages_util_exports);
var import_errors = require("../core/errors.js");
var import_scheduledMessageRepository = require("../database/repositories/scheduledMessageRepository.js");
var import_bot = require("../lib/bot/index.js");
var import_scheduledMessages = require("../lib/scheduledMessages/index.js");
async function postDueSchedules(client, now = /* @__PURE__ */ new Date()) {
  for (let processed = 0; processed < import_scheduledMessages.SCHEDULE_TIMING.perRun; processed += 1) {
    const due = await (0, import_scheduledMessageRepository.claimDueSchedule)(now, import_scheduledMessages.SCHEDULE_TIMING.leaseMs);
    if (due === null) return;
    const next = (0, import_scheduledMessages.nextAfter)(due.nextAt, due.repeat, now);
    const where = { guildId: due.guildId, channelId: due.channelId };
    if (now.getTime() - due.nextAt.getTime() > import_scheduledMessages.SCHEDULE_TIMING.lateByMs) {
      client.logger.info(where, "[SCHEDULED] A scheduled message was over an hour late, so that post was skipped.");
      await (0, import_scheduledMessageRepository.settleSchedule)(due, next);
      continue;
    }
    try {
      const outcome = await (0, import_scheduledMessages.deliverSchedule)(client, due);
      if (outcome === "sent") (0, import_bot.recordAction)(client, "schedule_post", due.guildId);
      if (outcome === "unreachable") {
        client.logger.info(
          where,
          "[SCHEDULED] A scheduled message could not be posted, because its channel is gone or the bot may not post there."
        );
      }
      await (0, import_scheduledMessageRepository.settleSchedule)(due, next);
    } catch (error) {
      client.logger.warn(
        { ...where, err: (0, import_errors.toError)(error) },
        "[SCHEDULED] A scheduled message could not be posted. It will be tried again in a couple of minutes."
      );
    }
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  postDueSchedules
});
//# sourceMappingURL=scheduledMessages.util.js.map