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
var logChannel_util_exports = {};
__export(logChannel_util_exports, {
  postToLogChannel: () => postToLogChannel
});
module.exports = __toCommonJS(logChannel_util_exports);
var import_errors = require("../../core/errors.js");
async function postToLogChannel(client, channelId, payload) {
  try {
    const channel = await client.channels.fetch(channelId);
    if (!channel?.isTextBased() || !channel.isSendable()) return false;
    await channel.send(payload);
    return true;
  } catch (error) {
    client.logger.warn(
      { err: (0, import_errors.toError)(error), channelId },
      "[LOG_CHANNEL] Could not post to a log channel. Check the ID and that the bot can send messages there."
    );
    return false;
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  postToLogChannel
});
//# sourceMappingURL=logChannel.util.js.map