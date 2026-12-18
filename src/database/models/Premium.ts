import { Schema, model } from "mongoose";

const premiumSchema = new Schema({
	targetId: { type: String, required: true, unique: true }, // Server (Guild) ID ya User ID
	expiresAt: { type: Date, required: true },
	planName: { type: String, default: "Velox Premium" },
	reminded: { type: Boolean, default: false },
});

export const PremiumModel = model("Premium", premiumSchema);

export async function isPremiumActive(targetId: string | null | undefined): Promise<boolean> {
	if (!targetId) return false;
	const record = await PremiumModel.findOne({ targetId });
	if (!record) return false;
	if (record.expiresAt.getTime() < Date.now()) {
		await PremiumModel.deleteOne({ targetId });
		return false;
	}
	return true;
}
