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
var site_exports = {};
__export(site_exports, {
  gitHubAdvice: () => gitHubAdvice,
  siteRoutes: () => siteRoutes
});
module.exports = __toCommonJS(site_exports);
var import_hono = require("hono");
var import_errors = require("../errors.js");
var import_validate = require("../validate.js");
var import_instance = require("../../config/instance.js");
var import_errors2 = require("../../core/errors.js");
var import_bot = require("../../lib/bot/index.js");
var import_site = require("../../lib/site/index.js");
var import_shared = require("@testify/shared");
const REFUSALS = {
  no_repository: () => (0, import_errors.notFound)("no_repository", "This bot's code is not in a GitHub repository this page can read."),
  private_repository: () => (0, import_errors.forbidden)("private_repository", "The repository is private, so its code is not shown here."),
  unknown_file: () => (0, import_errors.notFound)("unknown_file", "There is no such file in this release."),
  busy: () => new import_errors.ApiProblem(503, "source_busy", "Enough files have been read from GitHub this hour. Try this one again later.")
};
function gitHubAdvice(status, signedIn) {
  if (status === 401 && signedIn) {
    return "GitHub refused SITE_GITHUB_TOKEN, which may have expired or been revoked. Make a new one, or leave it blank.";
  }
  if ((status === 403 || status === 429) && !signedIn) {
    return "Without SITE_GITHUB_TOKEN GitHub allows 60 requests an hour from this machine's address, and on a shared host other customers can spend them first. Set it, and the token's own allowance of 5,000 an hour is used instead.";
  }
  return null;
}
async function fromGitHub(github, task) {
  try {
    return await task();
  } catch (error) {
    if (error instanceof import_site.SiteProblem) throw REFUSALS[error.reason]();
    if (error instanceof import_errors2.ServiceError) {
      const status = error.status ?? 0;
      const limited = status === 403 || status === 429;
      throw new import_errors.UpstreamProblem(
        status,
        limited ? "GitHub is limiting how often it is asked. Try again later." : "GitHub did not answer. Try again in a moment.",
        "GitHub",
        gitHubAdvice(status, github.signedIn)
      );
    }
    throw error;
  }
}
function siteRoutes(github) {
  return new import_hono.Hono().get("/", (context) => {
    const body = {
      dashboard: context.get("env").DASHBOARD_ENABLED,
      repository: (0, import_instance.instanceConfig)().repository,
      defaultPrefix: (0, import_instance.instanceConfig)().defaultPrefix,
      operator: (0, import_instance.instanceConfig)().operator,
      hostingPartner: (0, import_instance.instanceConfig)().hostingPartner,
      version: (0, import_bot.botVersion)(),
      featuresOff: import_shared.BOT_FEATURE_KEYS.filter((key) => context.get("client").featuresOff.has(key))
    };
    return context.json(body);
  }).get("/repository", async (context) => context.json(await fromGitHub(github, () => github.standing()))).get("/traffic", async (context) => context.json(await fromGitHub(github, () => github.traffic()))).get("/tree", async (context) => context.json(await fromGitHub(github, () => github.tree()))).get("/file", async (context) => {
    const { path } = (0, import_validate.parseQuery)(context, import_shared.sourceFileQuery);
    return context.json(await fromGitHub(github, () => github.file(path)));
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  gitHubAdvice,
  siteRoutes
});
//# sourceMappingURL=site.js.map