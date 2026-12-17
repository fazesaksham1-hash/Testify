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
var musicSystemPanel_util_exports = {};
__export(musicSystemPanel_util_exports, {
  djLine: () => djLine,
  musicSystemPanel: () => musicSystemPanel
});
module.exports = __toCommonJS(musicSystemPanel_util_exports);
var import_discord = require("discord.js");
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
var import_containers = require("../discord/containers.util.js");
var import_music = require("./music.constants.js");
var import_musicSettings = require("./musicSettings.util.js");
function djLine(settings) {
  if (settings.djRoleIds.length === 0) return "Anybody in the server can use the player.";
  return `Only these roles can use the player: ${settings.djRoleIds.map((roleId) => `<@&${roleId}>`).join(" ")}`;
}
function musicSystemPanel(settings, userId, note) {
  const parts = [(0, import_containers.text)("## \u{1F39B}\uFE0F Music system")];
  if (note !== void 0) parts.push((0, import_containers.text)(`-# ${note}`));
  parts.push(
    (0, import_containers.text)(
      settings.enabled ? "**On.** `/play` and the `/music` controls are available in this server." : "**Off.** Every music command is refused here until it is turned back on."
    ),
    (0, import_components.row)(
      (0, import_components.button)({
        id: (0, import_button.customId)(import_music.MUSIC_ID, settings.enabled ? "system-off" : "system-on", userId),
        label: settings.enabled ? "Turn off" : "Turn on",
        emoji: settings.enabled ? "\u{1F6AB}" : "\u2705",
        style: settings.enabled ? import_discord.ButtonStyle.Danger : import_discord.ButtonStyle.Success
      })
    ),
    (0, import_containers.divider)(),
    (0, import_containers.text)("### \u{1F3A7} DJ roles"),
    (0, import_containers.text)(djLine(settings)),
    // Pre-ticked, so removing a role is deselecting it rather than a second control to find.
    (0, import_components.row)(
      (0, import_components.roleSelect)({
        id: (0, import_button.customId)(import_music.MUSIC_ID, "djroles", userId),
        placeholder: "Leave empty to let anybody use it",
        minValues: 0,
        maxValues: import_musicSettings.MUSIC_LIMITS.maxDjRoles,
        defaultRoleIds: settings.djRoleIds
      })
    ),
    (0, import_containers.text)("-# Anybody with Manage Server can always use the player, whatever is chosen here.")
  );
  return (0, import_containers.withoutPings)((0, import_containers.containerMessage)((0, import_containers.container)({ category: "music", parts })));
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  djLine,
  musicSystemPanel
});
//# sourceMappingURL=musicSystemPanel.util.js.map