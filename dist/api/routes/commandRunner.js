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
var commandRunner_exports = {};
__export(commandRunner_exports, {
  commandRunner: () => commandRunner
});
module.exports = __toCommonJS(commandRunner_exports);
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_errors = require("../errors.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_instance = require("../../config/instance.js");
var import_errors2 = require("../../core/errors.js");
var import_commandToggleRepository = require("../../database/repositories/commandToggleRepository.js");
var import_bot = require("../../lib/bot/index.js");
var import_shared = require("@testify/shared");
const commandRunner = new import_hono.Hono();
commandRunner.use("*", import_session.requireOwner);
commandRunner.get("/", (context) => {
  const client = context.get("client");
  const runnable = [...client.commands.values()].filter((command) => (0, import_bot.runnableInDashboard)(command.name));
  const body = (0, import_bot.buildCatalogue)(runnable, {
    prefix: (0, import_instance.instanceConfig)().defaultPrefix,
    includeOwnerOnly: true
  });
  return context.json(body);
});
commandRunner.post("/:name", async (context) => {
  const client = context.get("client");
  const { name } = (0, import_validate.parseParams)(context, import_shared.commandNameParam);
  const request = await (0, import_validate.parseBody)(context, import_shared.commandRunRequest);
  const command = client.commands.get(name);
  if (command === void 0 || !(0, import_bot.runnableInDashboard)(name)) {
    throw (0, import_errors.notFound)("command_not_runnable", "That command cannot be run from here.");
  }
  const guild = resolveGuild(client, command, request.guildId ?? null);
  await assertEnabled(name, guild?.id ?? null);
  const session = context.get("session");
  const user = session === void 0 ? null : await client.users.fetch(session.userId).catch(() => null);
  if (user === null) throw (0, import_errors.badRequest)("Discord does not know your account, so the command has nobody to run as.");
  const interaction = new import_bot.DashboardInteraction(client, command, user, guild, request);
  const runner = pickRunner(command, request.subcommand ?? null);
  await runner(interaction, client);
  const outputs = interaction.captured.flatMap((reply) => (0, import_bot.serialiseReply)(reply));
  await (0, import_audit.auditChange)(context, {
    action: "command.run",
    summary: `Ran /${name}${request.subcommand === null || request.subcommand === void 0 ? "" : ` ${request.subcommand}`} from the dashboard`,
    after: { command: name, subcommand: request.subcommand ?? null, args: request.args, guildId: guild?.id ?? null }
  });
  const body = {
    command: name,
    subcommand: request.subcommand ?? null,
    ranAt: (/* @__PURE__ */ new Date()).toISOString(),
    outputs,
    degraded: outputs.some((output) => output.kind === "dropped")
  };
  return context.json(body);
});
function pickRunner(command, subcommand) {
  if (subcommand !== null) {
    const found = (command.subcommands ?? []).find((candidate) => candidate.name === subcommand);
    if (found === void 0) throw (0, import_errors.badRequest)(`\`${command.name}\` has no \`${subcommand}\` subcommand.`);
    return (input, client) => found.run(input, client);
  }
  if (command.run === void 0) {
    const names = (command.subcommands ?? []).map((candidate) => candidate.name).join(", ");
    throw (0, import_errors.badRequest)(`Pick which part of \`${command.name}\` to run: ${names}.`);
  }
  return (input, client) => command.run(input, client);
}
function resolveGuild(client, command, guildId) {
  if (guildId === null) {
    if (command.guildOnly === true) throw (0, import_errors.badRequest)(`\`/${command.name}\` needs a server. Pick one and try again.`);
    return null;
  }
  const guild = client.guilds.cache.get(guildId);
  if (guild === void 0) throw (0, import_errors.notInGuild)();
  return guild;
}
async function assertEnabled(name, guildId) {
  const [globally, inGuild] = await Promise.all([
    (0, import_commandToggleRepository.disabledGlobally)(),
    guildId === null ? Promise.resolve([]) : (0, import_commandToggleRepository.disabledInGuild)(guildId)
  ]);
  if (globally.includes(name)) throw new import_errors2.UserFacingError(`\`/${name}\` is switched off everywhere.`);
  if (inGuild.includes(name)) throw new import_errors2.UserFacingError(`\`/${name}\` is switched off in that server.`);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  commandRunner
});
//# sourceMappingURL=commandRunner.js.map