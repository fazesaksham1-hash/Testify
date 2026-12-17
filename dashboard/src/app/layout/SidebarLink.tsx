import { Lock } from "lucide-react";
import { useTranslation } from "react-i18next";
import { NavLink } from "react-router";
import { InboxBadge } from "@/app/layout/InboxBadge";
import { ICON_SLOT } from "@/app/layout/sidebarStyles";
import { Tooltip } from "@/components/primitives";
import { type NavItem } from "@/config/navigation";
import { cn } from "@/lib/cn";

/** `sr-only` rather than `hidden` at the icon-only width: `display: none` would leave the link named nothing. */
export function SidebarLink({ item, expanded = false }: { item: NavItem; expanded?: boolean }): React.JSX.Element {
	const { t } = useTranslation();
	const { to, labelKey, icon: Icon, hintKey, exact = true, badge } = item;
	const label = t(labelKey);

		// Check if this feature requires a subscription (Audit Logs, Leveling, Anti-Raid, AutoMod)
	const lowerPath = `${to} ${labelKey}`.toLowerCase();
	const isPremiumLocked =
		lowerPath.includes("audit") ||
		lowerPath.includes("level") ||
		lowerPath.includes("raid") ||
		lowerPath.includes("automod");


	return (
		<Tooltip label={hintKey === undefined ? label : t(hintKey)} placement="right">
			<NavLink
				to={to}
				end={exact}
				className={({ isActive }) =>
					cn(
						"rounded-card relative flex items-center gap-3 px-2 py-2 text-sm transition-colors duration-150",
						isActive ? "bg-card text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-card/60",
					)
				}
			>
				{({ isActive }) => (
					<>
						{/* Sits in the row's padding rather than in the flow, so the icon column does not shift. */}
						<span
							aria-hidden="true"
							className={cn(
								"bg-accent absolute top-1/2 left-0 w-0.5 -translate-y-1/2 rounded-full duration-200 ease-out",
								"transition-[height,opacity]",
								isActive ? "h-5 opacity-100" : "h-0 opacity-0",
							)}
						/>
						<span aria-hidden="true" className={ICON_SLOT}>
							<Icon size={18} />
						</span>
						<span className={expanded ? "truncate" : "sr-only truncate lg:not-sr-only"}>{label}</span>
						{isPremiumLocked && (
							<span
								title="Velox Premium Required"
								className={cn(
									"ml-auto inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold",
									expanded ? "inline-flex" : "hidden lg:inline-flex",
								)}
								style={{
									color: "#FFD700",
									backgroundColor: "rgba(255, 215, 0, 0.15)",
									border: "1px solid rgba(255, 215, 0, 0.5)",
								}}
							>
								<Lock size={11} color="#FFD700" strokeWidth={2.5} />
							</span>
						)}
						{badge !== undefined && <InboxBadge guildId={badge.guildId} expanded={expanded} />}
					</>
				)}
			</NavLink>
		</Tooltip>
	);
}
