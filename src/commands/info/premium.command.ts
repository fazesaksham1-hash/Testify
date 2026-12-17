import { defineCommand } from "@core/command";
import { isPremiumActive, PremiumModel } from "@database/models/Premium";
import { embed, reply } from "@lib/discord";
import { discordTime } from "@lib/format";

export default defineCommand({
	name: "premium",
	description: "View Velox Premium plans and check your server's subscription status.",
	category: "info",
	async run(interaction) {
		const guildId = interaction.guildId;
		const active = await isPremiumActive(guildId);
		const record = guildId ? await PremiumModel.findOne({ targetId: guildId }) : null;

		const statusText =
			active && record
				? `✅ **Active** — Expires ${discordTime(record.expiresAt, "R")}`
				: "❌ **Not Active** (Free Plan)";

		await reply(interaction, {
			embeds: [
				embed({
					category: "info",
					title: "👑 Velox Premium Subscription",
					description: [
						`**Server Status:** ${statusText}`,
						"",
						"### 🔒 Premium Features Included:",
						"• **Audit Logs** — Complete server activity & moderation logs",
						"• **Leveling & Rank Cards** — XP system, leaderboards & role rewards",
						"• **Anti-Raid & AutoMod** — Advanced spam & raid protection",
						"• **Temp Voice Channels** — Join-to-Create private voice rooms",
						"",
						"### 💳 Plans & Pricing:",
						"• **Monthly Plan:** ₹49 / month",
						"• **Yearly Plan:** ₹199 / year *(Save 65%)*",
						"",
						"👉 **How to Buy:** Join our [Support Server](https://discord.gg) or visit our [Web Dashboard](https://bot-hosting.cloud) to activate instantly via UPI!",
					].join("\n"),
				}),
			],
		});
	},
});

