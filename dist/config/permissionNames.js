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
var permissionNames_exports = {};
__export(permissionNames_exports, {
  PERMISSION_NAMES: () => PERMISSION_NAMES
});
module.exports = __toCommonJS(permissionNames_exports);
const PERMISSION_NAMES = {
  de: {
    Administrator: "Administrator",
    ManageGuild: "Server verwalten",
    ManageRoles: "Rollen verwalten",
    ManageChannels: "Kan\xE4le verwalten",
    ManageMessages: "Nachrichten verwalten",
    ModerateMembers: "Timeout f\xFCr Mitglieder",
    BanMembers: "Mitglieder bannen",
    KickMembers: "Mitglieder kicken",
    SendMessages: "Nachrichten senden",
    SendMessagesInThreads: "Nachrichten in Threads senden",
    EmbedLinks: "Links einbetten",
    AttachFiles: "Dateien anh\xE4ngen",
    ManageWebhooks: "WebHooks verwalten",
    ManageNicknames: "Nicknames verwalten",
    ManageGuildExpressions: "Ausdr\xFCcke verwalten",
    Speak: "Sprechen",
    Connect: "Verbinden",
    SendPolls: "Umfragen erstellen",
    ViewChannel: "Kan\xE4le ansehen",
    ReadMessageHistory: "Nachrichtenverlauf lesen",
    AddReactions: "Reaktionen hinzuf\xFCgen",
    ViewAuditLog: "Audit-Log anzeigen",
    MentionEveryone: "@everyone, @here und alle Rollen erw\xE4hnen"
  },
  es: {
    Administrator: "Administrador",
    ManageGuild: "Gestionar servidor",
    ManageRoles: "Gestionar roles",
    ManageChannels: "Gestionar canales",
    ManageMessages: "Gestionar mensajes",
    ModerateMembers: "Aislar temporalmente a miembros",
    BanMembers: "Banear miembros",
    KickMembers: "Expulsar miembros",
    SendMessages: "Enviar mensajes",
    SendMessagesInThreads: "Enviar mensajes en hilos",
    EmbedLinks: "Insertar enlaces",
    AttachFiles: "Adjuntar archivos",
    ManageWebhooks: "Gestionar webhooks",
    ManageNicknames: "Gestionar apodos",
    ManageGuildExpressions: "Gestionar expresiones",
    Speak: "Hablar",
    Connect: "Conectar",
    SendPolls: "Crear encuestas",
    ViewChannel: "Ver canales",
    ReadMessageHistory: "Leer el historial de mensajes",
    AddReactions: "A\xF1adir reacciones",
    ViewAuditLog: "Ver el registro de auditor\xEDa",
    MentionEveryone: "Mencionar @everyone, @here y todos los roles"
  },
  fr: {
    Administrator: "Administrateur",
    ManageGuild: "G\xE9rer le serveur",
    ManageRoles: "G\xE9rer les r\xF4les",
    ManageChannels: "G\xE9rer les salons",
    ManageMessages: "G\xE9rer les messages",
    ModerateMembers: "Exclure temporairement des membres",
    BanMembers: "Bannir des membres",
    KickMembers: "Expulser des membres",
    SendMessages: "Envoyer des messages",
    SendMessagesInThreads: "Envoyer des messages dans les fils",
    EmbedLinks: "Int\xE9grer des liens",
    AttachFiles: "Joindre des fichiers",
    ManageWebhooks: "G\xE9rer les webhooks",
    ManageNicknames: "G\xE9rer les pseudos",
    ManageGuildExpressions: "G\xE9rer les expressions",
    Speak: "Parler",
    Connect: "Se connecter",
    SendPolls: "Cr\xE9er des sondages",
    ViewChannel: "Voir les salons",
    ReadMessageHistory: "Voir les anciens messages",
    AddReactions: "Ajouter des r\xE9actions",
    ViewAuditLog: "Voir les logs du serveur",
    MentionEveryone: "Mentionner @everyone, @here et tous les r\xF4les"
  },
  it: {
    Administrator: "Amministratore",
    ManageGuild: "Gestisci server",
    ManageRoles: "Gestisci ruoli",
    ManageChannels: "Gestisci canali",
    ManageMessages: "Gestisci messaggi",
    ModerateMembers: "Metti i membri in timeout",
    BanMembers: "Bandisci membri",
    KickMembers: "Espelli membri",
    SendMessages: "Invia messaggi",
    SendMessagesInThreads: "Invia messaggi nei thread",
    EmbedLinks: "Incorpora link",
    AttachFiles: "Allega file",
    ManageWebhooks: "Gestisci webhook",
    ManageNicknames: "Gestisci nickname",
    ManageGuildExpressions: "Gestisci espressioni",
    Speak: "Parla",
    Connect: "Connettiti",
    SendPolls: "Crea sondaggi",
    ViewChannel: "Visualizza canali",
    ReadMessageHistory: "Leggi la cronologia dei messaggi",
    AddReactions: "Aggiungi reazioni",
    ViewAuditLog: "Visualizza registro attivit\xE0",
    MentionEveryone: "Menziona @everyone, @here e tutti i ruoli"
  },
  ru: {
    Administrator: "\u0410\u0434\u043C\u0438\u043D\u0438\u0441\u0442\u0440\u0430\u0442\u043E\u0440",
    ManageGuild: "\u0423\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C \u0441\u0435\u0440\u0432\u0435\u0440\u043E\u043C",
    ManageRoles: "\u0423\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C \u0440\u043E\u043B\u044F\u043C\u0438",
    ManageChannels: "\u0423\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C \u043A\u0430\u043D\u0430\u043B\u0430\u043C\u0438",
    ManageMessages: "\u0423\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044F\u043C\u0438",
    ModerateMembers: "\u041E\u0442\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C \u0443\u0447\u0430\u0441\u0442\u043D\u0438\u043A\u043E\u0432 \u0432 \u0442\u0430\u0439\u043C-\u0430\u0443\u0442",
    BanMembers: "\u0411\u0430\u043D\u0438\u0442\u044C \u0443\u0447\u0430\u0441\u0442\u043D\u0438\u043A\u043E\u0432",
    KickMembers: "\u0412\u044B\u0433\u043E\u043D\u044F\u0442\u044C \u0443\u0447\u0430\u0441\u0442\u043D\u0438\u043A\u043E\u0432",
    SendMessages: "\u041E\u0442\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044F",
    SendMessagesInThreads: "\u041E\u0442\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044F \u0432 \u0432\u0435\u0442\u043A\u0430\u0445",
    EmbedLinks: "\u0412\u0441\u0442\u0440\u0430\u0438\u0432\u0430\u0442\u044C \u0441\u0441\u044B\u043B\u043A\u0438",
    AttachFiles: "\u041F\u0440\u0438\u043A\u0440\u0435\u043F\u043B\u044F\u0442\u044C \u0444\u0430\u0439\u043B\u044B",
    ManageWebhooks: "\u0423\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C \u0432\u0435\u0431\u0445\u0443\u043A\u0430\u043C\u0438",
    ManageNicknames: "\u0423\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C \u043D\u0438\u043A\u043D\u0435\u0439\u043C\u0430\u043C\u0438",
    ManageGuildExpressions: "\u0423\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C \u0432\u044B\u0440\u0430\u0436\u0435\u043D\u0438\u044F\u043C\u0438",
    Speak: "\u0413\u043E\u0432\u043E\u0440\u0438\u0442\u044C",
    Connect: "\u041F\u043E\u0434\u043A\u043B\u044E\u0447\u0430\u0442\u044C\u0441\u044F",
    SendPolls: "\u0421\u043E\u0437\u0434\u0430\u0432\u0430\u0442\u044C \u043E\u043F\u0440\u043E\u0441\u044B",
    ViewChannel: "\u041F\u0440\u043E\u0441\u043C\u0430\u0442\u0440\u0438\u0432\u0430\u0442\u044C \u043A\u0430\u043D\u0430\u043B\u044B",
    ReadMessageHistory: "\u0427\u0438\u0442\u0430\u0442\u044C \u0438\u0441\u0442\u043E\u0440\u0438\u044E \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0439",
    AddReactions: "\u0414\u043E\u0431\u0430\u0432\u043B\u044F\u0442\u044C \u0440\u0435\u0430\u043A\u0446\u0438\u0438",
    ViewAuditLog: "\u041F\u0440\u043E\u0441\u043C\u0430\u0442\u0440\u0438\u0432\u0430\u0442\u044C \u0436\u0443\u0440\u043D\u0430\u043B \u0430\u0443\u0434\u0438\u0442\u0430",
    MentionEveryone: "\u0423\u043F\u043E\u043C\u0438\u043D\u0430\u0442\u044C @everyone, @here \u0438 \u0432\u0441\u0435 \u0440\u043E\u043B\u0438"
  },
  nl: {
    Administrator: "Beheerder",
    ManageGuild: "Server beheren",
    ManageRoles: "Rollen beheren",
    ManageChannels: "Kanalen beheren",
    ManageMessages: "Berichten beheren",
    ModerateMembers: "Leden een time-out geven",
    BanMembers: "Leden verbannen",
    KickMembers: "Leden verwijderen",
    SendMessages: "Berichten versturen",
    SendMessagesInThreads: "Berichten versturen in threads",
    EmbedLinks: "Links insluiten",
    AttachFiles: "Bestanden bijvoegen",
    ManageWebhooks: "Webhooks beheren",
    ManageNicknames: "Bijnamen beheren",
    ManageGuildExpressions: "Expressies beheren",
    Speak: "Spreken",
    Connect: "Verbinden",
    SendPolls: "Peilingen maken",
    ViewChannel: "Kanalen bekijken",
    ReadMessageHistory: "Berichtgeschiedenis lezen",
    AddReactions: "Reacties toevoegen",
    ViewAuditLog: "Auditlogboek bekijken",
    MentionEveryone: "@everyone, @here en alle rollen vermelden"
  },
  ja: {
    Administrator: "\u7BA1\u7406\u8005",
    ManageGuild: "\u30B5\u30FC\u30D0\u30FC\u7BA1\u7406",
    ManageRoles: "\u30ED\u30FC\u30EB\u306E\u7BA1\u7406",
    ManageChannels: "\u30C1\u30E3\u30F3\u30CD\u30EB\u306E\u7BA1\u7406",
    ManageMessages: "\u30E1\u30C3\u30BB\u30FC\u30B8\u306E\u7BA1\u7406",
    ModerateMembers: "\u30E1\u30F3\u30D0\u30FC\u3092\u30BF\u30A4\u30E0\u30A2\u30A6\u30C8",
    BanMembers: "\u30E1\u30F3\u30D0\u30FC\u3092BAN",
    KickMembers: "\u30E1\u30F3\u30D0\u30FC\u3092\u30AD\u30C3\u30AF",
    SendMessages: "\u30E1\u30C3\u30BB\u30FC\u30B8\u3092\u9001\u4FE1",
    SendMessagesInThreads: "\u30B9\u30EC\u30C3\u30C9\u3067\u30E1\u30C3\u30BB\u30FC\u30B8\u3092\u9001\u4FE1",
    EmbedLinks: "\u57CB\u3081\u8FBC\u307F\u30EA\u30F3\u30AF",
    AttachFiles: "\u30D5\u30A1\u30A4\u30EB\u3092\u6DFB\u4ED8",
    ManageWebhooks: "\u30A6\u30A7\u30D6\u30D5\u30C3\u30AF\u306E\u7BA1\u7406",
    ManageNicknames: "\u30CB\u30C3\u30AF\u30CD\u30FC\u30E0\u306E\u7BA1\u7406",
    ManageGuildExpressions: "\u30A8\u30AF\u30B9\u30D7\u30EC\u30C3\u30B7\u30E7\u30F3\u306E\u7BA1\u7406",
    Speak: "\u767A\u8A00",
    Connect: "\u63A5\u7D9A",
    SendPolls: "\u6295\u7968\u306E\u4F5C\u6210",
    ViewChannel: "\u30C1\u30E3\u30F3\u30CD\u30EB\u3092\u898B\u308B",
    ReadMessageHistory: "\u30E1\u30C3\u30BB\u30FC\u30B8\u5C65\u6B74\u3092\u8AAD\u3080",
    AddReactions: "\u30EA\u30A2\u30AF\u30B7\u30E7\u30F3\u306E\u8FFD\u52A0",
    ViewAuditLog: "\u76E3\u67FB\u30ED\u30B0\u3092\u8868\u793A",
    MentionEveryone: "@everyone\u3001@here\u3001\u5168\u3066\u306E\u30ED\u30FC\u30EB\u306B\u30E1\u30F3\u30B7\u30E7\u30F3"
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  PERMISSION_NAMES
});
//# sourceMappingURL=permissionNames.js.map