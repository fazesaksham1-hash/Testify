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
var reply_util_exports = {};
__export(reply_util_exports, {
  redrawPanel: () => redrawPanel,
  reply: () => reply
});
module.exports = __toCommonJS(reply_util_exports);
var import_discord = require("discord.js");
async function reply(interaction, options) {
  if (interaction.deferred || interaction.replied) {
    await interaction.editReply(options);
    return;
  }
  await interaction.reply(options);
}
async function redrawPanel(interaction, panel) {
  if (!interaction.isModalSubmit() || interaction.isFromMessage()) {
    await interaction.update(panel);
  } else {
    await interaction.reply({ ...panel, flags: import_discord.MessageFlags.IsComponentsV2 | import_discord.MessageFlags.Ephemeral });
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  redrawPanel,
  reply
});
//# sourceMappingURL=reply.util.js.map