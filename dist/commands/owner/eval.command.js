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
var eval_command_exports = {};
__export(eval_command_exports, {
  default: () => eval_command_default
});
module.exports = __toCommonJS(eval_command_exports);
var import_node_util = require("node:util");
var import_node_vm = require("node:vm");
var import_theme = require("../../config/theme.js");
var import_checks = require("../../core/checks.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_bot = require("../../lib/bot/index.js");
var import_discord = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
const SECRET_PATTERN = /(token|secret|password|mongodb(_|-)?uri|api(_|-)?key)/i;
function redact(output, secrets) {
  let cleaned = output;
  for (const secret of secrets) {
    if (secret.length >= 8) cleaned = cleaned.replaceAll(secret, "[redacted]");
  }
  return cleaned;
}
const evalCommand = (0, import_command.defineCommand)({
  name: "eval",
  description: "Evaluates JavaScript. Owner only.",
  category: "owner",
  private: true,
  ownerOnly: true,
  options: [
    { name: "code", description: "The code to evaluate.", type: "string", required: true },
    { name: "depth", description: "Inspection depth.", type: "integer", min: 0, max: 5 }
  ],
  async run(interaction, client) {
    if (!client.isOwner(interaction.user.id)) {
      await (0, import_bot.reportOwnerAttempt)(client, interaction, evalCommand);
      throw new import_errors.UserFacingError(import_checks.OWNER_ONLY_REFUSAL);
    }
    const code = interaction.options.getString("code", true);
    const depth = interaction.options.getInteger("depth") ?? 1;
    await interaction.deferReply();
    const startedAt = process.hrtime.bigint();
    let output;
    let failed = false;
    try {
      const result = await (0, import_node_vm.runInNewContext)(
        `(async () => { ${code.includes("return") ? code : `return ${code}`} })()`,
        { client, interaction, console: void 0 },
        { timeout: 5e3 }
      );
      output = typeof result === "string" ? result : (0, import_node_util.inspect)(result, { depth });
    } catch (error) {
      failed = true;
      output = (0, import_errors.toError)(error).message;
    }
    const elapsedMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
    const secrets = Object.entries(client.env).filter(([key]) => SECRET_PATTERN.test(key)).map(([, value]) => String(value));
    const shown = redact(output, secrets);
    await (0, import_bot.reportEval)(client, interaction, { code, output: shown, failed, elapsedMs });
    await (0, import_discord.reply)(interaction, {
      embeds: [
        (0, import_discord.embed)({
          colour: failed ? import_theme.theme.colours.error : import_theme.theme.colours.success,
          title: failed ? "Evaluation failed" : "Evaluation result",
          fields: [
            { name: "Input", value: `\`\`\`js
${(0, import_format.truncate)(code, 900)}
\`\`\`` },
            { name: "Output", value: `\`\`\`js
${(0, import_format.truncate)(shown, 900)}
\`\`\`` },
            { name: "Took", value: `${elapsedMs.toFixed(2)}ms`, inline: true }
          ]
        })
      ]
    });
  }
});
var eval_command_default = evalCommand;
//# sourceMappingURL=eval.command.js.map