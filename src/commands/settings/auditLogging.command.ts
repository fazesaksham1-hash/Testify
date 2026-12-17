import { PermissionFlagsBits } from "discord.js";
import { defineCommand, inGuild } from "@core/command";
import { UserFacingError } from "@core/errors";
import { isPremiumActive } from "@database/models/Premium";
import { getAuditLogConfig } from "@database/repositories/auditLogRepository";
import { dashboardHint } from "@lib/bot";
import { reply } from "@lib/discord";
import { auditPanel } from "@lib/moderation";

export default defineCommand({
	name: "audit-logging",
	description: "Chooses which server events get logged, and where.",
	category: "settings",
	private: true,
	aliases: ["auditlog", "logging"],
	guildOnly: true,
	permissions: [PermissionFlagsBits.ManageGuild],
	botPermissions: [PermissionFlagsBits.SendMessages, PermissionFlagsBits.EmbedLinks],

	async run(interaction, client) {
		const guild = inGuild(interaction);
		const active = await isPremiumActive(guild.id);
		if (!active) {
			throw new UserFacingError(
				"👑 **Velox Premium Required!**\n**Audit Logs** are only available for Premium servers. Run `/premium` to upgrade!",
			);
		}

		const config = await getAuditLogConfig(guild.id);

		await reply(
			interaction,
			auditPanel(
				{
					channelId: config?.channelId ?? null,
					enabled: config?.enabledLogs ?? [],
					hint: dashboardHint(client.env, `/guilds/${guild.id}/audit-log`),
				},
				interaction.user.id,
			),
		);
	},
});

