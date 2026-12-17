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
var testPost_exports = {};
__export(testPost_exports, {
  testPost: () => testPost,
  testPostLimiter: () => testPostLimiter
});
module.exports = __toCommonJS(testPost_exports);
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_errors = require("../errors.js");
var import_rateLimit = require("../middleware/rateLimit.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_constants = require("../../config/constants.js");
var import_strings = require("../../config/strings.js");
var import_settings = require("../../lib/settings/index.js");
var import_shared = require("@testify/shared");
const testPost = new import_hono.Hono();
testPost.use("*", import_session.requireGuild);
const TEST_POST_AREAS = {
  greeting: ["welcome"],
  goodbye: ["welcome"],
  birthday: ["birthdays"],
  announcement: ["announcements"],
  plain: ["sticky", "scheduled-messages", "auto-responders"]
};
const testPostLimiter = new import_rateLimit.RateLimiter({ limit: import_shared.TEST_POST_LIMITS.perMinute, windowMs: import_constants.MINUTE_MS });
testPost.post("/", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const body = await (0, import_validate.parseBody)(context, import_shared.testPostBody);
  const areas = (0, import_context.areasOf)(context);
  const off = context.get("client").featuresOff;
  if (TEST_POST_AREAS[body.kind].every((area) => (0, import_shared.screenIsOff)(off, `/guilds/${guild.id}/${area}`) !== null)) {
    throw (0, import_errors.featureOff)();
  }
  if (areas !== null && !TEST_POST_AREAS[body.kind].some((area) => areas.includes(area))) {
    throw (0, import_errors.forbidden)("not_granted", "Your access to that server does not include this.");
  }
  const reader = (0, import_context.readerOf)(context) ?? await guild.members.fetch((0, import_context.actorOf)(context).id).catch(() => null);
  if (reader === null) throw (0, import_errors.forbidden)("not_a_member", import_strings.strings.testPost.notAMember);
  const verdict = testPostLimiter.check(`${guild.id}:${reader.id}`);
  if (!verdict.allowed) throw (0, import_errors.tooManyRequests)(Math.ceil(verdict.retryAfterMs / 1e3));
  if (await (0, import_settings.sendTestPost)(body, reader) === "closed") throw (0, import_errors.forbidden)("dm_closed", import_strings.strings.testPost.dmClosed);
  await (0, import_audit.auditChange)(context, {
    action: "test.send",
    summary: `Sent themselves a test of ${import_strings.strings.testPost.what[body.kind]}`,
    after: { kind: body.kind }
  });
  return context.body(null, 204);
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  testPost,
  testPostLimiter
});
//# sourceMappingURL=testPost.js.map