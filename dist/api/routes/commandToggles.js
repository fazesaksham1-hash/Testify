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
var commandToggles_exports = {};
__export(commandToggles_exports, {
  globalCommandToggles: () => globalCommandToggles,
  guildCommandToggles: () => guildCommandToggles
});
module.exports = __toCommonJS(commandToggles_exports);
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_commandToggleRepository = require("../../database/repositories/commandToggleRepository.js");
var import_shared = require("@testify/shared");
function ordinary(context, names) {
  const commands = context.get("client").commands;
  return names.filter((name) => commands.get(name)?.ownerOnly !== true);
}
const guildCommandToggles = new import_hono.Hono();
guildCommandToggles.use("*", import_session.requireGuild);
guildCommandToggles.get("/", async (context) => {
  const guildId = (0, import_context.guildIdOf)(context);
  const [disabled, globally] = await Promise.all([(0, import_commandToggleRepository.disabledInGuild)(guildId), (0, import_commandToggleRepository.disabledGlobally)()]);
  const body = {
    disabled: ordinary(context, disabled),
    disabledGlobally: ordinary(context, globally),
    locked: [...import_shared.ALWAYS_ENABLED]
  };
  return context.json(body);
});
guildCommandToggles.put("/", async (context) => {
  const guildId = (0, import_context.guildIdOf)(context);
  const { disabled } = await (0, import_validate.parseBody)(context, import_shared.commandTogglePut);
  const session = context.get("session");
  const kept = ordinary(context, disabled);
  await (0, import_commandToggleRepository.setDisabled)(guildId, kept, session?.userId ?? null);
  await (0, import_audit.auditChange)(context, {
    action: "commands.toggle",
    summary: kept.length === 0 ? "Turned every command back on" : `Switched off ${String(kept.length)} commands in this server`,
    after: { disabled: kept }
  });
  const body = {
    disabled: kept,
    disabledGlobally: ordinary(context, await (0, import_commandToggleRepository.disabledGlobally)()),
    locked: [...import_shared.ALWAYS_ENABLED]
  };
  return context.json(body);
});
const globalCommandToggles = new import_hono.Hono();
globalCommandToggles.get("/", async (context) => {
  const body = {
    disabled: await (0, import_commandToggleRepository.disabledGlobally)(),
    disabledGlobally: [],
    locked: [...import_shared.ALWAYS_ENABLED]
  };
  return context.json(body);
});
globalCommandToggles.put("/", async (context) => {
  const { disabled } = await (0, import_validate.parseBody)(context, import_shared.commandTogglePut);
  const session = context.get("session");
  await (0, import_commandToggleRepository.setDisabled)(import_commandToggleRepository.GLOBAL_SCOPE, disabled, session?.userId ?? null);
  await (0, import_audit.auditChange)(context, {
    action: "commands.toggle-global",
    summary: disabled.length === 0 ? "Turned every command back on everywhere" : `Switched off ${String(disabled.length)} commands everywhere`,
    after: { disabled }
  });
  const body = { disabled, disabledGlobally: [], locked: [...import_shared.ALWAYS_ENABLED] };
  return context.json(body);
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  globalCommandToggles,
  guildCommandToggles
});
//# sourceMappingURL=commandToggles.js.map