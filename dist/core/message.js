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
var message_exports = {};
__export(message_exports, {
  MESSAGE_HANDLER: () => MESSAGE_HANDLER,
  defineMessageHandler: () => defineMessageHandler,
  runMessageHandlers: () => runMessageHandlers
});
module.exports = __toCommonJS(message_exports);
var import_errors = require("./errors.js");
const MESSAGE_HANDLER = /* @__PURE__ */ Symbol.for("testify.messageHandler");
function defineMessageHandler(handler) {
  return Object.defineProperty(handler, MESSAGE_HANDLER, { value: true, enumerable: false });
}
async function runMessageHandlers(message, client) {
  if (client.paused) return;
  for (const handler of client.messageHandlers) {
    if (message.author.bot && !handler.allowBots) continue;
    try {
      if (await handler.run(message, client) === true) return;
    } catch (error) {
      client.logger.error(
        { err: (0, import_errors.toError)(error), handler: handler.name },
        "[MESSAGE_HANDLER_ERROR] A message handler failed."
      );
    }
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  MESSAGE_HANDLER,
  defineMessageHandler,
  runMessageHandlers
});
//# sourceMappingURL=message.js.map