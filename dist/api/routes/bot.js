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
var bot_exports = {};
__export(bot_exports, {
  bot: () => bot
});
module.exports = __toCommonJS(bot_exports);
var import_hono = require("hono");
var import_errors = require("../errors.js");
var import_brand = require("../../core/brand.js");
var import_bot = require("../../lib/bot/index.js");
const bot = new import_hono.Hono().get("/", async (context) => {
  const identity = await (0, import_bot.botIdentity)(context.get("client"));
  if (identity === null) {
    const name = (0, import_brand.botName)();
    throw new import_errors.ApiProblem(503, "bot_connecting", `${name} is still connecting to Discord. Try again in a moment.`);
  }
  return context.json(identity);
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  bot
});
//# sourceMappingURL=bot.js.map