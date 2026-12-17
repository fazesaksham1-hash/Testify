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
var scheduledMessages_exports = {};
__export(scheduledMessages_exports, {
  scheduledMessages: () => scheduledMessages
});
module.exports = __toCommonJS(scheduledMessages_exports);
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_errors = require("../errors.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_scheduledMessageRepository = require("../../database/repositories/scheduledMessageRepository.js");
var import_scheduledMessages = require("../../lib/scheduledMessages/index.js");
var import_shared = require("@testify/shared");
const scheduledMessages = new import_hono.Hono();
scheduledMessages.use("*", import_session.requireGuild);
const fieldsOf = (body) => ({ ...body, nextAt: new Date(body.nextAt) });
async function existing(guildId, messageId) {
  if (await (0, import_scheduledMessageRepository.findSchedule)(guildId, messageId) === null) {
    throw (0, import_errors.notFound)(
      "scheduled_message_not_found",
      "That scheduled message has been deleted, or has already been posted."
    );
  }
}
scheduledMessages.get("/", async (context) => context.json(await (0, import_scheduledMessages.readSchedules)((0, import_context.guildOf)(context))));
scheduledMessages.post("/", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const body = await (0, import_validate.parseBody)(context, import_shared.scheduledMessageInput);
  await (0, import_scheduledMessages.addSchedule)(guild, fieldsOf(body), context.get("session")?.userId ?? null);
  await (0, import_audit.auditChange)(context, { action: "schedule.create", summary: `Scheduled a message in <#${body.channelId}>` });
  return context.json(await (0, import_scheduledMessages.readSchedules)(guild), 201);
});
scheduledMessages.put("/:messageId", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const { messageId } = (0, import_validate.parseParams)(context, import_shared.scheduledMessageParams);
  await existing(guild.id, messageId);
  const body = await (0, import_validate.parseBody)(context, import_shared.scheduledMessageInput);
  await (0, import_scheduledMessages.changeSchedule)(guild, messageId, fieldsOf(body), context.get("session")?.userId ?? null);
  await (0, import_audit.auditChange)(context, {
    action: "schedule.update",
    summary: `Edited a scheduled message in <#${body.channelId}>`
  });
  return context.json(await (0, import_scheduledMessages.readSchedules)(guild));
});
scheduledMessages.delete("/:messageId", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const { messageId } = (0, import_validate.parseParams)(context, import_shared.scheduledMessageParams);
  await existing(guild.id, messageId);
  await (0, import_scheduledMessages.removeSchedule)(guild, messageId);
  await (0, import_audit.auditChange)(context, { action: "schedule.delete", summary: "Deleted a scheduled message" });
  return context.json(await (0, import_scheduledMessages.readSchedules)(guild));
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  scheduledMessages
});
//# sourceMappingURL=scheduledMessages.js.map