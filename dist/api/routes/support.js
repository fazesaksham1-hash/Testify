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
var support_exports = {};
__export(support_exports, {
  supportArticles: () => supportArticles,
  supportQuestions: () => supportQuestions
});
module.exports = __toCommonJS(support_exports);
var import_hono = require("hono");
var import_errors = require("../errors.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_instance = require("../../config/instance.js");
var import_support = require("../../lib/support/index.js");
var import_shared = require("@testify/shared");
const supportArticles = new import_hono.Hono();
const supportQuestions = new import_hono.Hono();
supportQuestions.use("*", import_session.requireAuth);
supportArticles.get("/", (context) => {
  const client = context.get("client");
  const body = {
    articles: (0, import_support.supportDesk)(client).catalogue((0, import_support.supportContext)((0, import_instance.instanceConfig)().defaultPrefix))
  };
  return context.json(body);
});
supportQuestions.post("/ask", async (context) => {
  const client = context.get("client");
  const { question } = await (0, import_validate.parseBody)(context, import_shared.supportQuestion);
  const { reply, by } = await (0, import_support.supportDesk)(client).answer(question, (0, import_support.supportContext)((0, import_instance.instanceConfig)().defaultPrefix));
  (0, import_support.countAnswer)(client, "dashboard", reply, by);
  const body = reply;
  return context.json(body);
});
supportArticles.get("/articles/:articleId", (context) => {
  const client = context.get("client");
  const { articleId } = (0, import_validate.parseParams)(context, import_shared.supportArticleParams);
  const help = (0, import_support.supportContext)((0, import_instance.instanceConfig)().defaultPrefix);
  const desk = (0, import_support.supportDesk)(client);
  const answer = desk.article(articleId, help);
  if (answer === null) throw (0, import_errors.notFound)("unknown_article", "There is no help article with that id.");
  const body = { answer, related: desk.relatedTo(articleId, help) };
  return context.json(body);
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  supportArticles,
  supportQuestions
});
//# sourceMappingURL=support.js.map