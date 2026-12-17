import { defineCommand } from "@core/command";
import { UserFacingError } from "@core/errors";
import { PremiumModel } from "@database/models/Premium";
import { embed, reply, successEmbed } from "@lib/discord";
import { discordTime } from "@lib/format";

export default defineCommand({
	name: "give-premium",
	description: "Manage Velox Premium subscriptions for servers.",
	category: "owner",
	private: true,
	ownerOnly: true,
	subcommands: [
		{
			name: "add",
			description: "Grant Velox Premium to a server.",
			options: [
				{ name: "server_id", description: "Server (Guild) ID to activate.", type: "string", required: true },
				{ name: "days", description: "Duration in days (e.g. 30 or 365).", type: "integer", required: true },
			],
			async run(interaction) {
				const targetId = interaction.options.getString("server_id", true).trim();
				const days = interaction.options.getInteger("days", true);
				if (days <= 0) throw new UserFacingError("Days must be greater than 0.");

				const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
				await PremiumModel.findOneAndUpdate(
					{ targetId },
					{ targetId, expiresAt, planName: "Velox Premium" },
					{ upsert: true, new: true },
				);

				await reply(interaction, {
					embeds: [
						successEmbed(
							`👑 **Velox Premium** activated for \`${targetId}\` for **${days} days** (Expires ${discordTime(expiresAt, "R")}).`,
						),
					],
				});
			},
		},
		{
			name: "remove",
			description: "Revoke Velox Premium from a server.",
			options: [{ name: "server_id", description: "Server (Guild) ID to revoke.", type: "string", required: true }],
			async run(interaction) {
				const targetId = interaction.options.getString("server_id", true).trim();
				const deleted = await PremiumModel.findOneAndDelete({ targetId });
				if (!deleted) throw new UserFacingError("That server does not have an active subscription.");

				await reply(interaction, {
					embeds: [successEmbed(`Removed Velox Premium from \`${targetId}\`.`)],
				});
			},
		},
		{
			name: "list",
			description: "List all active premium servers.",
			async run(interaction) {
				const list = await PremiumModel.find({ expiresAt: { $gt: new Date() } }).limit(25);
				await reply(interaction, {
					embeds: [
						embed({
							category: "owner",
							title: `Active Premium Subscriptions (${list.length})`,
							description:
								list.map((item) => `• \`${item.targetId}\` — expires ${discordTime(item.expiresAt, "R")}`).join("\n") ||
								"No active subscriptions.",
						}),
					],
				});
			},
		},
	],
});
