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
var instance_exports = {};
__export(instance_exports, {
  INSTANCE_DEFAULTS: () => INSTANCE_DEFAULTS,
  InstanceError: () => InstanceError,
  instanceConfig: () => instanceConfig,
  instanceFile: () => instanceFile,
  instanceFileSchema: () => instanceFileSchema,
  instanceJsonSchema: () => instanceJsonSchema,
  loadInstance: () => loadInstance,
  readInstance: () => readInstance,
  resetInstance: () => resetInstance,
  useInstance: () => useInstance
});
module.exports = __toCommonJS(instance_exports);
var import_node_fs = require("node:fs");
var import_node_path = require("node:path");
var import_zod = require("zod");
var import_shared = require("@testify/shared");
const INSTANCE_DEFAULTS = Object.freeze({
  repository: "https://github.com/Kkkermit/Testify",
  supportServer: "https://discord.gg/xcMVwAVjSD",
  developer: "Kkermit",
  operator: null,
  defaultPrefix: import_shared.DEFAULT_PREFIX,
  greetInviter: true,
  hostingPartner: null
});
const httpsLink = import_zod.z.string().trim().max(200, "is too long").regex(/^https:\/\/[^\s<>"]+$/, "should be an https:// link");
const repository = httpsLink.refine(
  (value) => (0, import_shared.repositoryCoordinates)(value) !== null,
  "should be a GitHub repository, like https://github.com/you/your-fork"
).transform((value) => {
  const { owner, repo } = (0, import_shared.repositoryCoordinates)(value) ?? { owner: "", repo: "" };
  return `https://github.com/${owner}/${repo}`;
});
const contact = import_zod.z.string().trim().max(200, "is too long").refine((value) => (0, import_shared.contactHref)(value) !== null, "should be an email address or an https:// link");
const instanceFileSchema = import_zod.z.strictObject({
  $schema: import_zod.z.string().optional(),
  repository: repository.describe(
    "Your copy's GitHub repository. The website's source browser shows it, and the bot's Source code buttons open it."
  ).optional(),
  supportServer: import_zod.z.union([import_zod.z.null(), httpsLink]).describe("Where the bot's Support buttons lead, such as a Discord invite. null hides them.").optional(),
  developer: (0, import_shared.plainLine)(1, 64).describe("Who /bot info names as the developer.").optional(),
  operator: import_zod.z.strictObject({
    name: (0, import_shared.plainLine)(1, 100).describe("A person or an organisation."),
    contact: contact.describe("An email address or an https:// page.")
  }).nullable().describe("Who runs this copy and how to reach them, shown on the privacy notice and the terms.").optional(),
  defaultPrefix: import_shared.prefixText.describe("The prefix a server starts with until it picks its own. Up to 8 characters, with no spaces.").optional(),
  greetInviter: import_zod.z.boolean().describe("Sends whoever adds the bot to a server a direct message on how to get started.").optional(),
  hostingPartner: import_zod.z.strictObject({
    name: (0, import_shared.plainLine)(1, 64).describe("The host's name."),
    url: httpsLink.describe("Where the link leads, such as a referral link.")
  }).nullable().describe(
    "A paid host the home page and the dashboard's sidebar link to, labelled as an affiliate link. null shows nothing."
  ).optional()
});
function instanceFile(env) {
  if (env.TESTIFY_CONFIG_JSON !== void 0) {
    return { name: "TESTIFY_CONFIG_JSON", path: "", exists: true, text: env.TESTIFY_CONFIG_JSON };
  }
  const given = env.TESTIFY_CONFIG ?? "testify.config.json";
  const path = (0, import_node_path.resolve)(process.cwd(), given);
  return { name: (0, import_node_path.basename)(given), path, exists: (0, import_node_fs.statSync)(path, { throwIfNoEntry: false })?.isFile() ?? false };
}
class InstanceError extends Error {
  file;
  problems;
  constructor(file, problems) {
    const lines = problems.map((problem) => `  ${problem.key} ${problem.message}`).join("\n");
    super(`Your ${file.name} needs attention:

${lines}`);
    this.name = "InstanceError";
    this.file = file;
    this.problems = problems;
  }
}
function problemsOf(error) {
  return error.issues.map((issue) => {
    if (issue.code === "unrecognized_keys") {
      const where = issue.path.length === 0 ? "" : `${issue.path.join(".")}.`;
      return { key: issue.keys.map((key) => `${where}${key}`).join(", "), message: "is not a setting this bot has" };
    }
    return { key: issue.path.join("."), message: issue.message };
  });
}
function readInstance(file) {
  if (!file.exists) return INSTANCE_DEFAULTS;
  let raw;
  try {
    raw = JSON.parse(file.text ?? (0, import_node_fs.readFileSync)(file.path, "utf8"));
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new InstanceError(file, [{ key: file.name, message: `is not valid JSON: ${reason}` }]);
  }
  const result = instanceFileSchema.safeParse(raw);
  if (!result.success) throw new InstanceError(file, problemsOf(result.error));
  const given = Object.fromEntries(
    Object.entries(result.data).filter(([key, value]) => key !== "$schema" && value !== void 0)
  );
  return Object.freeze({ ...INSTANCE_DEFAULTS, ...given });
}
let loaded = null;
function loadInstance(env) {
  loaded = readInstance(instanceFile(env));
  return loaded;
}
function instanceConfig() {
  return loaded ?? INSTANCE_DEFAULTS;
}
function useInstance(config) {
  loaded = config;
}
function resetInstance() {
  loaded = null;
}
function instanceJsonSchema() {
  const { $schema, ...rest } = import_zod.z.toJSONSchema(instanceFileSchema, { io: "input", unrepresentable: "any" });
  return {
    $schema,
    title: "testify.config.json",
    description: "What makes this copy of the bot your own. Every setting is optional; docs/customising.md lists them.",
    ...rest
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  INSTANCE_DEFAULTS,
  InstanceError,
  instanceConfig,
  instanceFile,
  instanceFileSchema,
  instanceJsonSchema,
  loadInstance,
  readInstance,
  resetInstance,
  useInstance
});
//# sourceMappingURL=instance.js.map