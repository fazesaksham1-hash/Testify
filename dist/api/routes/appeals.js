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
var appeals_exports = {};
__export(appeals_exports, {
  appeals: () => appeals
});
module.exports = __toCommonJS(appeals_exports);
var import_hono = require("hono");
var import_errors = require("../errors.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_appeals = require("../../lib/appeals/index.js");
var import_shared = require("@testify/shared");
const appeals = new import_hono.Hono();
appeals.use("*", import_session.requireAuth);
function signedIn(context) {
  const session = context.get("session");
  if (session === void 0) throw (0, import_errors.unauthorised)();
  return { id: session.userId, username: session.username };
}
appeals.get("/", async (context) => context.json(await (0, import_appeals.readOwnAppeals)(context.get("client"), signedIn(context).id)));
appeals.post("/:guildId", async (context) => {
  const { guildId } = (0, import_validate.parseParams)(context, import_shared.appealServerParams);
  const { text } = await (0, import_validate.parseBody)(context, import_shared.appealBody);
  return context.json(await (0, import_appeals.submitAppeal)(context.get("client"), guildId, signedIn(context), text), 201);
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  appeals
});
//# sourceMappingURL=appeals.js.map