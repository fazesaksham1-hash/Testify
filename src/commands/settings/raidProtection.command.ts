import { PermissionFlagsBits } from "discord.js";
import { defineCommand, inGuild } from "@core/command";
import { UserFacingError } from "@core/errors";
import { isPremiumActive } from "@database/models/Premium";
import { reply } from "@lib/discord";
import { RAID_COMMAND, raidPanel, readRaidOverview } from "@lib/raid";

export default defineCommand({
	name: RAID_COMMAND,
	description: "Holds back brand new accounts and alerts staff when joins spike.",
	category: "settings",
	private: true,
	aliases: ["raid", "anti-raid"],
	guildOnly: true,
	permissions: [PermissionFlagsBits.ManageGuild, PermissionFlagsBits.ModerateMembers],

	async run(interaction) {
		const guild = inGuild(interaction);
		const active = await isPremiumActive(guild.id);
		if (!active) {
			throw new UserFacingError(
				"👑 **Velox Premium Required!**\n**Anti-Raid Protection** is only available for Premium servers. Run `/premium` to upgrade!",
			);
		}

		await reply(interaction, raidPanel(await readRaidOverview(guild), interaction.user.id));
	},
});
