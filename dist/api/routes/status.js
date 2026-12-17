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
var status_exports = {};
__export(status_exports, {
  forgetStatus: () => forgetStatus,
  status: () => status
});
module.exports = __toCommonJS(status_exports);
var import_hono = require("hono");
var import_bot = require("../../lib/bot/index.js");
const FRESH_MS = 5e3;
let cached = null;
function forgetStatus() {
  cached = null;
}
const status = new import_hono.Hono();
status.get("/", async (context) => {
  const client = context.get("client");
  const now = Date.now();
  if (cached === null || now - cached.at > FRESH_MS) {
    const entry = { at: now, body: (0, import_bot.statusReport)(client, { now }) };
    cached = entry;
    entry.body.catch(() => {
      if (cached === entry) cached = null;
    });
  }
  return context.json(await cached.body);
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  forgetStatus,
  status
});
//# sourceMappingURL=status.js.map