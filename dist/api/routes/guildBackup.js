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
var guildBackup_exports = {};
__export(guildBackup_exports, {
  clearProgramReports: () => clearProgramReports,
  guildBackup: () => guildBackup
});
module.exports = __toCommonJS(guildBackup_exports);
var import_hono = require("hono");
var import_context = require("../context.js");
var import_errors = require("../errors.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_theme = require("../../config/theme.js");
var import_bot = require("../../lib/bot/index.js");
var import_discord = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
var import_shared = require("@testify/shared");
const guildBackup = new import_hono.Hono();
let reports = new import_bot.AttemptThrottle();
function clearProgramReports() {
  reports = new import_bot.AttemptThrottle();
}
guildBackup.use("*", import_session.requireGuild);
guildBackup.post("/program", async (context) => {
  const { head } = await (0, import_validate.parseBody)(context, import_shared.programReport);
  if (!(0, import_shared.runsAsProgram)(Uint8Array.from(head)))
    throw (0, import_errors.badRequest)("Those bytes are not the start of a program or a script.");
  const client = context.get("client");
  const guild = (0, import_context.guildOf)(context);
  const actor = (0, import_context.actorOf)(context);
  const held = reports.admit(`${guild.id}:${actor.id}`, Date.now());
  if (held === null) return context.body(null, 204);
  client.logger.warn(
    { userId: actor.id, guildId: guild.id },
    "[BACKUP] Somebody chose a program or a script as a backup. Nothing in it was opened or run."
  );
  const channel = (0, import_bot.ownerLogChannel)(client);
  if (channel !== void 0) {
    await (0, import_bot.postToLogChannel)(client, channel, {
      embeds: [
        (0, import_discord.embed)({
          colour: import_theme.theme.colours.severe,
          title: "\u26A0\uFE0F A program was chosen as a backup",
          description: "They chose a program or a script on the dashboard's Back up and copy page. Nothing in it was opened or run, and nothing was blocked: somebody may have talked them into it.",
          fields: [
            { name: "Account", value: `${(0, import_format.escapeMarkdown)(actor.name)} (\`${actor.id}\`)`, inline: true },
            { name: "Server", value: `${(0, import_format.escapeMarkdown)(guild.name)} (\`${guild.id}\`)`, inline: true },
            ...held > 0 ? [{ name: "Held back", value: `${String(held)} more in the minute before this` }] : []
          ],
          footer: "Block them with /blacklist add only if it looks deliberate."
        })
      ],
      allowedMentions: { parse: [] }
    });
  }
  return context.body(null, 204);
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  clearProgramReports,
  guildBackup
});
//# sourceMappingURL=guildBackup.js.map