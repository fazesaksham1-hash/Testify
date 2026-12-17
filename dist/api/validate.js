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
var validate_exports = {};
__export(validate_exports, {
  parseBody: () => parseBody,
  parseParams: () => parseParams,
  parseQuery: () => parseQuery
});
module.exports = __toCommonJS(validate_exports);
var import_errors = require("./errors.js");
function issuesOf(error) {
  return error.issues.map((issue) => ({ path: issue.path.map(String).join("."), message: issue.message }));
}
function validated(schema, value, what) {
  const result = schema.safeParse(value);
  if (result.success) return result.data;
  throw (0, import_errors.badRequest)(`Those ${what} are not valid.`, issuesOf(result.error));
}
function parseParams(context, schema) {
  return validated(schema, context.req.param(), "parameters");
}
function parseQuery(context, schema) {
  return validated(schema, context.req.query(), "query parameters");
}
async function parseBody(context, schema) {
  let body;
  try {
    body = await context.req.json();
  } catch {
    throw (0, import_errors.badRequest)("The request body is not valid JSON.");
  }
  return validated(schema, body, "fields");
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  parseBody,
  parseParams,
  parseQuery
});
//# sourceMappingURL=validate.js.map