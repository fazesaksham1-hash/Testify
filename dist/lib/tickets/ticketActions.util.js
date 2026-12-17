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
var ticketActions_util_exports = {};
__export(ticketActions_util_exports, {
  applyTickets: () => applyTickets,
  normaliseTicketSetup: () => normaliseTicketSetup,
  publishTicketPanel: () => publishTicketPanel,
  readTickets: () => readTickets,
  staffRoleProblem: () => staffRoleProblem
});
module.exports = __toCommonJS(ticketActions_util_exports);
var import_discord = require("discord.js");
var import_button = require("../../core/button.js");
var import_errors = require("../../core/errors.js");
var import_ticketRepository = require("../../database/repositories/ticketRepository.js");
var import_components = require("../discord/components.util.js");
var import_embeds = require("../discord/embeds.util.js");
var import_problemText = require("../format/problemText.util.js");
var import_roleReach = require("../roles/roleReach.util.js");
var import_tickets2 = require("./tickets.constants.js");
var import_shared = require("@testify/shared");
const DEFAULT_DESCRIPTION = "Press the button below and we will be with you shortly.";
const DEFAULT_LABEL = "Create ticket";
const chosen = (id) => id === void 0 || id === "" ? null : id;
function normaliseTicketSetup(setup, openTickets = 0) {
  return {
    enabled: setup !== null,
    panelChannelId: chosen(setup?.channelId),
    categoryId: chosen(setup?.categoryId),
    transcriptChannelId: chosen(setup?.transcriptChannelId),
    staffRoleId: chosen(setup?.handlerRoleId),
    description: setup?.description ?? DEFAULT_DESCRIPTION,
    buttonLabel: setup?.buttonLabel ?? DEFAULT_LABEL,
    posted: (setup?.messageId ?? null) !== null,
    openTickets
  };
}
async function readTickets(guild) {
  const [setup, open] = await Promise.all([(0, import_ticketRepository.getTicketSetup)(guild.id), (0, import_ticketRepository.countOpenTickets)(guild.id)]);
  return normaliseTicketSetup(setup, open);
}
async function publishTicketPanel(guild, settings, existingMessageId = null) {
  if (settings.panelChannelId === null) throw new import_errors.UserFacingError("Choose a channel first.");
  const channel = await guild.channels.fetch(settings.panelChannelId).catch(() => null);
  if (channel?.isSendable() !== true) {
    throw new import_errors.UserFacingError("I cannot post in that channel any more. Pick another one.");
  }
  const payload = {
    embeds: [(0, import_embeds.embed)({ category: "tickets", title: "Need a hand?", description: settings.description })],
    components: [
      (0, import_components.row)(
        (0, import_components.button)({
          id: (0, import_button.customId)(import_tickets2.TICKET_ID, "open"),
          label: settings.buttonLabel,
          emoji: "\u{1F3AB}",
          style: import_discord.ButtonStyle.Primary
        })
      )
    ]
  };
  if (existingMessageId !== null) {
    const already = await channel.messages.fetch(existingMessageId).catch(() => null);
    if (already !== null) {
      await already.edit(payload);
      return already.id;
    }
  }
  return (await channel.send(payload)).id;
}
function staffRoleProblem(guild, roleId, mentionsEveryRole) {
  if (roleId === guild.id) return "Pick a staff role rather than @everyone, or every member would see every ticket.";
  const role = guild.roles.cache.get(roleId);
  return role === void 0 ? "That role is not in this server." : (0, import_roleReach.pingProblem)(role, mentionsEveryRole);
}
async function applyTickets(guild, patch, everyoneRoleId, mentionsEveryRole) {
  const current = await readTickets(guild);
  if (patch.staffRoleId !== void 0 && patch.staffRoleId !== current.staffRoleId) {
    const problem2 = staffRoleProblem(guild, patch.staffRoleId, mentionsEveryRole);
    if (problem2 !== null) return { problem: problem2 };
  }
  const next = {
    ...current,
    panelChannelId: patch.panelChannelId ?? current.panelChannelId,
    categoryId: patch.categoryId ?? current.categoryId,
    transcriptChannelId: patch.transcriptChannelId ?? current.transcriptChannelId,
    staffRoleId: patch.staffRoleId ?? current.staffRoleId,
    description: patch.description ?? current.description,
    buttonLabel: patch.buttonLabel ?? current.buttonLabel
  };
  const problem = (0, import_shared.ticketBlocked)(next);
  if (problem !== null) return { problem: (0, import_problemText.problemText)(problem) };
  const moved = patch.panelChannelId !== void 0 && patch.panelChannelId !== current.panelChannelId;
  const existing = moved ? null : (await (0, import_ticketRepository.getTicketSetup)(guild.id))?.messageId ?? null;
  const messageId = patch.publish === true ? await publishTicketPanel(guild, next, existing) : existing;
  await (0, import_ticketRepository.saveTicketSetup)(guild.id, {
    channelId: next.panelChannelId ?? "",
    categoryId: next.categoryId ?? "",
    transcriptChannelId: next.transcriptChannelId ?? "",
    handlerRoleId: next.staffRoleId ?? "",
    everyoneRoleId,
    description: next.description,
    buttonLabel: next.buttonLabel,
    buttonEmoji: "\u{1F3AB}",
    messageId
  });
  return { settings: { ...next, enabled: true, posted: messageId !== null } };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  applyTickets,
  normaliseTicketSetup,
  publishTicketPanel,
  readTickets,
  staffRoleProblem
});
//# sourceMappingURL=ticketActions.util.js.map