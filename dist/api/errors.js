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
var errors_exports = {};
__export(errors_exports, {
  ApiProblem: () => ApiProblem,
  UpstreamProblem: () => UpstreamProblem,
  asProblem: () => asProblem,
  badRequest: () => badRequest,
  featureOff: () => featureOff,
  forbidden: () => forbidden,
  notFound: () => notFound,
  notInGuild: () => notInGuild,
  problemBody: () => problemBody,
  tooManyRequests: () => tooManyRequests,
  unauthorised: () => unauthorised
});
module.exports = __toCommonJS(errors_exports);
var import_brand = require("../core/brand.js");
var import_errors = require("../core/errors.js");
class ApiProblem extends Error {
  status;
  code;
  issues;
  /** Set on the response by the error boundary, which builds a fresh one and would otherwise drop them. */
  headers;
  constructor(status, code, message, issues = [], headers = {}) {
    super(message);
    this.name = "ApiProblem";
    this.status = status;
    this.code = code;
    this.issues = issues;
    this.headers = headers;
  }
}
class UpstreamProblem extends ApiProblem {
  /** What the service answered, so a log line can tell a rate limit from an outage; 0 when it did not answer. */
  upstreamStatus;
  service;
  /** What the host can do about it, for the log only; the reader sees `message`. */
  advice;
  constructor(upstreamStatus, message, service = "Discord", advice = null) {
    super(502, service === "Discord" ? "discord_unreachable" : "github_unreachable", message);
    this.name = "UpstreamProblem";
    this.upstreamStatus = upstreamStatus;
    this.service = service;
    this.advice = advice;
  }
}
function problemBody(problem) {
  return {
    error: {
      code: problem.code,
      message: problem.message,
      ...problem.issues.length > 0 ? { issues: problem.issues } : {}
    }
  };
}
const badRequest = (message, issues = []) => new ApiProblem(400, "invalid", message, issues);
const unauthorised = () => new ApiProblem(401, "unauthenticated", "You are not signed in, or your session has expired.");
const forbidden = (code, message) => new ApiProblem(403, code, message);
const notFound = (code = "not_found", message = "No such endpoint.") => new ApiProblem(404, code, message);
const featureOff = () => notFound("feature_off", "That part of the bot is switched off.");
const notInGuild = () => notFound("guild_not_found", `${(0, import_brand.botName)()} is not in that server.`);
const tooManyRequests = (retryAfterSeconds) => new ApiProblem(
  429,
  "rate_limited",
  `Too many requests. Try again in ${String(retryAfterSeconds)} second${retryAfterSeconds === 1 ? "" : "s"}.`,
  [],
  { "Retry-After": String(retryAfterSeconds) }
);
function asProblem(error) {
  if (error instanceof ApiProblem) return error;
  if (error instanceof import_errors.UserFacingError) return badRequest(error.message);
  return new ApiProblem(500, "internal", "Something went wrong on our side.");
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ApiProblem,
  UpstreamProblem,
  asProblem,
  badRequest,
  featureOff,
  forbidden,
  notFound,
  notInGuild,
  problemBody,
  tooManyRequests,
  unauthorised
});
//# sourceMappingURL=errors.js.map