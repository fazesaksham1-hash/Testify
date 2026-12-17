"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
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
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var accountRepository_exports = {};
__export(accountRepository_exports, {
  ERASURE: () => ERASURE,
  eraseUserData: () => eraseUserData
});
module.exports = __toCommonJS(accountRepository_exports);
var import_mongoose = __toESM(require("mongoose"));
var import_afk = require("../models/afk.schema.js");
var import_appeal = require("../models/appeal.schema.js");
var import_autoResponder = require("../models/autoResponder.schema.js");
var import_birthday = require("../models/birthday.schema.js");
var import_botSettings = require("../models/botSettings.schema.js");
var import_botStats = require("../models/botStats.schema.js");
var import_casinoHand = require("../models/casinoHand.schema.js");
var import_casinoSettings = require("../models/casinoSettings.schema.js");
var import_casinoStats = require("../models/casinoStats.schema.js");
var import_commandToggles = require("../models/commandToggles.schema.js");
var import_counting = require("../models/counting.schema.js");
var import_dashboardAccess = require("../models/dashboardAccess.schema.js");
var import_dashboardAudit = require("../models/dashboardAudit.schema.js");
var import_dashboardSession = require("../models/dashboardSession.schema.js");
var import_economy = require("../models/economy.schema.js");
var import_giveaway = require("../models/giveaway.schema.js");
var import_goodbye = require("../models/goodbye.schema.js");
var import_idea = require("../models/idea.schema.js");
var import_insights = require("../models/insights.schema.js");
var import_invite = require("../models/invite.schema.js");
var import_levelling = require("../models/levelling.schema.js");
var import_lottery = require("../models/lottery.schema.js");
var import_modCase = require("../models/modCase.schema.js");
var import_moderation = require("../models/moderation.schema.js");
var import_modmail = require("../models/modmail.schema.js");
var import_musicSettings = require("../models/musicSettings.schema.js");
var import_notice = require("../models/notice.schema.js");
var import_profile = require("../models/profile.schema.js");
var import_raid = require("../models/raid.schema.js");
var import_reminder = require("../models/reminder.schema.js");
var import_roleMenu = require("../models/roleMenu.schema.js");
var import_rouletteRound = require("../models/rouletteRound.schema.js");
var import_scheduledMessage = require("../models/scheduledMessage.schema.js");
var import_shopRole = require("../models/shopRole.schema.js");
var import_starboard = require("../models/starboard.schema.js");
var import_tempVoice = require("../models/tempVoice.schema.js");
var import_tickets = require("../models/tickets.schema.js");
var import_treasure = require("../models/treasure.schema.js");
var import_tuning = require("../models/tuning.schema.js");
var import_verification = require("../models/verification.schema.js");
var import_shared = require("@testify/shared");
const ERASURE = {
  afk: { userId: "delete" },
  // Their own instruction not to be counted, which deleting the rest must not undo.
  analyticsoptouts: { userId: "keep" },
  appeals: { userId: "delete", decidedBy: "anonymise" },
  appealsettings: { updatedBy: "anonymise" },
  autoresponders: { updatedBy: "anonymise" },
  birthdays: { userId: "delete" },
  birthdaysettings: { updatedBy: "anonymise" },
  blacklist: { userId: "keep" },
  botnotices: { authorId: "anonymise" },
  botsettings: { updatedBy: "anonymise" },
  casinohands: { userId: "delete" },
  casinosettings: { updatedBy: "anonymise" },
  casinostats: { userId: "delete" },
  commandtoggles: { updatedBy: "anonymise" },
  countingSchema: { lastUserId: "anonymise" },
  dashboardaccess: { userId: "delete", addedBy: "anonymise" },
  dashboardaudit: { actorId: "anonymise" },
  dashboardsession: { userId: "delete" },
  DmLogger: { authorId: "delete" },
  Economy: { userId: "delete", lastRobbedBy: "anonymise" },
  giveaways_x: { hostedBy: "anonymise", winnerIds: "anonymise" },
  goodbyesettings: { updatedBy: "anonymise" },
  guildChannelSchema: { userId: "anonymise" },
  ideas: { authorId: "delete", decidedBy: "anonymise", upVoters: "remove", downVoters: "remove" },
  ideasettings: { updatedBy: "anonymise" },
  invitejoins: { memberId: "delete", inviterId: "anonymise" },
  invitesettings: { updatedBy: "anonymise" },
  Lottery: {
    createdBy: "anonymise",
    lastModifiedBy: "anonymise",
    "entries.userId": "remove",
    "history.winners.userId": "anonymise"
  },
  memberday: { userId: "delete" },
  membermove: { userId: "delete" },
  modcases: { userId: "keep", moderatorId: "anonymise" },
  modcasesettings: { updatedBy: "anonymise" },
  modmailsettings: { updatedBy: "anonymise" },
  modmailthreads: { userId: "delete", closedBy: "anonymise" },
  musicsettings: { updatedBy: "anonymise" },
  noticereaders: { userId: "delete" },
  Profile: { userId: "delete" },
  raidsettings: { updatedBy: "anonymise" },
  reminders: { userId: "delete" },
  servertuning: { updatedBy: "anonymise" },
  shoproles: { updatedBy: "anonymise" },
  rolemenus: { updatedBy: "anonymise" },
  rouletterounds: { hostId: "anonymise", players: "remove" },
  scheduledmessages: { updatedBy: "anonymise" },
  SoftbanEntry: { userId: "keep", moderatorId: "anonymise" },
  starboardsettings: { updatedBy: "anonymise" },
  starposts: { authorId: "anonymise" },
  tempvoicechannels: { ownerId: "anonymise" },
  tempvoicesettings: { updatedBy: "anonymise" },
  Ticket: { ownerId: "anonymise", memberIds: "remove", claimedById: "anonymise" },
  TreasureConfig: { createdBy: "anonymise", lastModifiedBy: "anonymise" },
  UserLevel: { userId: "delete" },
  verify: { verifiedIds: "remove" },
  verifyusers: { userId: "delete" },
  warnpunishments: { lastModifiedBy: "anonymise" },
  warnTutorial: { userId: "keep", "warnings.executorId": "anonymise", "warnings.edits.editedById": "anonymise" }
};
const OLD_RUN_LOG = "commandruns";
async function eraseUserData(userId) {
  const gone = import_shared.DELETED_USER_ID;
  const name = import_shared.DELETED_USER_NAME;
  const [ideas, appeals] = await Promise.all([
    import_idea.Idea.find({ authorId: userId }, { channelId: 1, messageId: 1 }).lean().exec(),
    import_appeal.Appeal.find({ userId }, { channelId: 1, messageId: 1 }).lean().exec()
  ]);
  await Promise.all([
    import_afk.AfkStatus.deleteMany({ userId }).exec(),
    import_appeal.Appeal.deleteMany({ userId }).exec(),
    import_birthday.SharedBirthday.deleteMany({ userId }).exec(),
    import_casinoHand.CasinoHand.deleteMany({ userId }).exec(),
    import_casinoStats.CasinoStats.deleteMany({ userId }).exec(),
    import_dashboardAccess.DashboardAccess.deleteMany({ userId }).exec(),
    import_mongoose.default.connection.db?.collection(OLD_RUN_LOG).deleteMany({ userId }),
    import_dashboardSession.DashboardSessions.deleteMany({ userId }).exec(),
    import_moderation.DmLog.deleteMany({ authorId: userId }).exec(),
    import_economy.Economy.deleteMany({ userId }).exec(),
    import_idea.Idea.deleteMany({ authorId: userId }).exec(),
    import_invite.InviteJoin.deleteMany({ memberId: userId }).exec(),
    import_insights.MemberDays.deleteMany({ userId }).exec(),
    import_insights.MemberMoves.deleteMany({ userId }).exec(),
    import_modmail.ModmailThread.deleteMany({ userId }).exec(),
    import_notice.NoticeReader.deleteMany({ userId }).exec(),
    import_verification.PendingVerify.deleteMany({ userId }).exec(),
    import_profile.Profile.deleteMany({ userId }).exec(),
    import_reminder.Reminder.deleteMany({ userId }).exec(),
    import_levelling.UserLevel.deleteMany({ userId }).exec(),
    import_economy.Economy.updateMany({ lastRobbedBy: userId }, { $set: { lastRobbedBy: null } }).exec(),
    import_counting.Counting.updateMany({ lastUserId: userId }, { $set: { lastUserId: null } }).exec(),
    import_idea.Idea.updateMany(
      { $or: [{ upVoters: userId }, { downVoters: userId }] },
      { $pull: { upVoters: userId, downVoters: userId } }
    ).exec(),
    import_idea.Idea.updateMany({ decidedBy: userId }, { $set: { decidedBy: null, decidedByName: null } }).exec(),
    import_appeal.Appeal.updateMany({ decidedBy: userId }, { $set: { decidedBy: null, decidedByName: null } }).exec(),
    import_modmail.ModmailThread.updateMany({ closedBy: userId }, { $set: { closedBy: null } }).exec(),
    import_invite.InviteJoin.updateMany({ inviterId: userId }, { $set: { inviterId: gone, inviterName: name } }).exec(),
    import_lottery.Lottery.updateMany({ "entries.userId": userId }, { $pull: { entries: { userId } } }).exec(),
    import_lottery.Lottery.updateMany(
      { "history.winners.userId": userId },
      { $set: { "history.$[].winners.$[winner].userId": gone, "history.$[].winners.$[winner].userTag": name } },
      { arrayFilters: [{ "winner.userId": userId }] }
    ).exec(),
    import_lottery.Lottery.updateMany({ createdBy: userId }, { $set: { createdBy: gone } }).exec(),
    import_lottery.Lottery.updateMany({ lastModifiedBy: userId }, { $set: { lastModifiedBy: gone } }).exec(),
    import_treasure.TreasureConfig.updateMany({ createdBy: userId }, { $set: { createdBy: gone } }).exec(),
    import_treasure.TreasureConfig.updateMany({ lastModifiedBy: userId }, { $set: { lastModifiedBy: gone } }).exec(),
    import_moderation.WarnLadderConfig.updateMany({ lastModifiedBy: userId }, { $set: { lastModifiedBy: gone } }).exec(),
    import_moderation.Warnings.updateMany(
      { "warnings.executorId": userId },
      { $set: { "warnings.$[warning].executorId": gone, "warnings.$[warning].executorTag": name } },
      { arrayFilters: [{ "warning.executorId": userId }] }
    ).exec(),
    import_moderation.Warnings.updateMany(
      { "warnings.edits.editedById": userId },
      { $set: { "warnings.$[].edits.$[edit].editedById": gone, "warnings.$[].edits.$[edit].editedByTag": name } },
      { arrayFilters: [{ "edit.editedById": userId }] }
    ).exec(),
    import_modCase.ModCaseEntry.updateMany({ moderatorId: userId }, { $set: { moderatorId: gone, moderatorName: name } }).exec(),
    import_moderation.Softban.updateMany({ moderatorId: userId }, { $set: { moderatorId: gone } }).exec(),
    import_dashboardAudit.DashboardAudits.updateMany({ actorId: userId }, { $set: { actorId: gone, actorTag: name } }).exec(),
    import_dashboardAccess.DashboardAccess.updateMany({ addedBy: userId }, { $set: { addedBy: gone, addedByName: name } }).exec(),
    import_notice.BotNotice.updateMany({ authorId: userId }, { $set: { authorId: gone } }).exec(),
    import_botStats.FixedStats.updateMany({ userId }, { $set: { userId: gone } }).exec(),
    import_starboard.StarPost.updateMany({ authorId: userId }, { $set: { authorId: gone } }).exec(),
    import_tempVoice.TempChannel.updateMany({ ownerId: userId }, { $set: { ownerId: gone } }).exec(),
    import_tickets.Ticket.updateMany({ ownerId: userId }, { $set: { ownerId: gone } }).exec(),
    import_tickets.Ticket.updateMany({ claimedById: userId }, { $set: { claimedById: gone } }).exec(),
    import_tickets.Ticket.updateMany({ memberIds: userId }, { $pull: { memberIds: userId } }).exec(),
    import_verification.VerifyConfig.updateMany({ verifiedIds: userId }, { $pull: { verifiedIds: userId } }).exec(),
    import_giveaway.Giveaway.updateMany({ winnerIds: userId }, { $set: { "winnerIds.$": gone } }).exec(),
    import_giveaway.Giveaway.updateMany({ hostedBy: `<@${userId}>` }, { $unset: { hostedBy: 1 } }).exec(),
    import_rouletteRound.RouletteRound.updateMany({ hostId: userId }, { $set: { hostId: gone, hostName: name } }).exec(),
    import_rouletteRound.RouletteRound.updateMany(
      { [`players.${userId}`]: { $exists: true } },
      { $unset: { [`players.${userId}`]: 1 } }
    ).exec(),
    import_appeal.AppealSettingsConfig.updateMany({ updatedBy: userId }, { $set: { updatedBy: null } }).exec(),
    import_autoResponder.AutoResponderEntry.updateMany({ updatedBy: userId }, { $set: { updatedBy: null } }).exec(),
    import_birthday.BirthdaySettingsConfig.updateMany({ updatedBy: userId }, { $set: { updatedBy: null } }).exec(),
    import_botSettings.BotSettingsConfig.updateMany({ updatedBy: userId }, { $set: { updatedBy: null } }).exec(),
    import_casinoSettings.CasinoSettingsConfig.updateMany({ updatedBy: userId }, { $set: { updatedBy: null } }).exec(),
    import_commandToggles.CommandToggleConfig.updateMany({ updatedBy: userId }, { $set: { updatedBy: null } }).exec(),
    import_goodbye.GoodbyeSettingsConfig.updateMany({ updatedBy: userId }, { $set: { updatedBy: null } }).exec(),
    import_idea.IdeaSettingsConfig.updateMany({ updatedBy: userId }, { $set: { updatedBy: null } }).exec(),
    import_invite.InviteSettingsConfig.updateMany({ updatedBy: userId }, { $set: { updatedBy: null } }).exec(),
    import_modCase.ModCaseSettings.updateMany({ updatedBy: userId }, { $set: { updatedBy: null } }).exec(),
    import_modmail.ModmailSettingsConfig.updateMany({ updatedBy: userId }, { $set: { updatedBy: null } }).exec(),
    import_musicSettings.MusicSettingsConfig.updateMany({ updatedBy: userId }, { $set: { updatedBy: null } }).exec(),
    import_raid.RaidSettingsConfig.updateMany({ updatedBy: userId }, { $set: { updatedBy: null } }).exec(),
    import_roleMenu.RoleMenu.updateMany({ updatedBy: userId }, { $set: { updatedBy: null } }).exec(),
    import_scheduledMessage.ScheduledPost.updateMany({ updatedBy: userId }, { $set: { updatedBy: null } }).exec(),
    import_starboard.StarboardSettingsConfig.updateMany({ updatedBy: userId }, { $set: { updatedBy: null } }).exec(),
    import_tempVoice.TempVoiceSettingsConfig.updateMany({ updatedBy: userId }, { $set: { updatedBy: null } }).exec(),
    import_tuning.TuningConfig.updateMany({ updatedBy: userId }, { $set: { updatedBy: null } }).exec(),
    import_shopRole.ShopRoleEntry.updateMany({ updatedBy: userId }, { $set: { updatedBy: null } }).exec()
  ]);
  return [...ideas, ...appeals].flatMap(
    ({ channelId, messageId }) => typeof channelId === "string" && typeof messageId === "string" ? [{ channelId, messageId }] : []
  );
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ERASURE,
  eraseUserData
});
//# sourceMappingURL=accountRepository.js.map