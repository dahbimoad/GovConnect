"use client";

import { UserButton } from "@clerk/nextjs";
import { Command, Zap, Rocket, Crown, Loader2 } from "lucide-react";

import DashboardBreadcrumb from "@/components/dashboard-breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import ThemeSwitcher from "./theme-switcher";
import { useDbUser } from "@/hooks/use-db-user";
import { useUsage } from "@/features/usage/hooks/use-usage";
import { UserTier, UserRole } from "@prisma/client";
import { cn } from "@/lib/utils";

export default function DashboardHeader() {
    const { data: user } = useDbUser();
    
    // Admins don't need to see usage stats or tier
    const isAdmin = user?.role === UserRole.ADMIN;
    
    // Only fetch usage data for non-admin users
    const shouldFetchUsage = !isAdmin && user !== undefined;
    const { data: usageResponse, isLoading: isLoadingUsage } = useUsage({ 
        enabled: shouldFetchUsage
    });
    
    const usageData = usageResponse?.status === 'SUCCESS' ? usageResponse.data : null;

    // Tier badge config
    const getTierConfig = (tier?: UserTier) => {
        switch (tier) {
            case UserTier.FREE:
                return {
                    label: "Free",
                    icon: Zap,
                    className: "bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20",
                };
            case UserTier.PRO:
                return {
                    label: "Pro",
                    icon: Rocket,
                    className: "bg-purple-500/10 text-purple-600 dark:text-purple-400 hover:bg-purple-500/20",
                };
            case UserTier.ENTERPRISE:
                return {
                    label: "Enterprise",
                    icon: Crown,
                    className: "bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20",
                };
            default:
                return {
                    label: "Free",
                    icon: Zap,
                    className: "bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20",
                };
        }
    };

    const tierConfig = getTierConfig(user?.tier);
    const TierIcon = tierConfig.icon;

    // Calculate percentage for color coding
    const getUsageColor = () => {
        if (!usageData) return "text-muted-foreground";
        const percentage = (usageData.unlockCount / usageData.limit) * 100;
        if (percentage >= 90) return "text-red-600 dark:text-red-400";
        if (percentage >= 70) return "text-amber-600 dark:text-amber-400";
        return "text-green-600 dark:text-green-400";
    };

    return (
        <div className="flex w-full items-center justify-between gap-2">
            <div className="flex items-center gap-2 md:gap-3 overflow-hidden min-w-0 flex-1">
                <Tooltip delayDuration={100}>
                    <TooltipTrigger asChild>
                        <SidebarTrigger className="hover:bg-muted rounded-md shrink-0" />
                    </TooltipTrigger>
                    <TooltipContent side="bottom" align="start" className="flex items-center gap-2 py-2">
                        <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
                            <Command className="size-3" />B
                        </kbd>
                        <span className="text-xs">Toggle Sidebar</span>
                    </TooltipContent>
                </Tooltip>
                <Separator orientation="vertical" className="h-5 shrink-0" />
                <div className="min-w-0 flex-1">
                    <DashboardBreadcrumb />
                </div>
            </div>

            <div className="flex items-center gap-1.5 md:gap-2.5 shrink-0">
                {/* Usage Stats - Only show for regular users */}
                {!isAdmin && (
                    <>
                        {isLoadingUsage ? (
                            <div className="hidden sm:flex items-center gap-2 px-2 md:px-3 py-1.5 rounded-md bg-muted">
                                <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
                                <span className="text-xs md:text-sm text-muted-foreground hidden md:inline">Loading...</span>
                            </div>
                        ) : usageData ? (
                            <Tooltip delayDuration={100}>
                                <TooltipTrigger asChild>
                                    <div className="hidden sm:flex items-center gap-1.5 md:gap-2 px-2 md:px-3 py-1.5 rounded-md bg-muted/50 border hover:bg-muted transition-colors cursor-default">
                                        <span className={cn("text-xs md:text-sm font-semibold tabular-nums", getUsageColor())}>
                                            {usageData.remaining}
                                        </span>
                                        <span className="text-xs md:text-sm text-muted-foreground">/</span>
                                        <span className="text-xs md:text-sm text-muted-foreground tabular-nums">
                                            {usageData.limit}
                                        </span>
                                    </div>
                                </TooltipTrigger>
                                <TooltipContent side="bottom" align="end">
                                    <div className="text-xs space-y-1">
                                        <p className="font-semibold">Daily Usage</p>
                                        <p>Used: {usageData.unlockCount} unlocks</p>
                                        <p>Remaining: {usageData.remaining} unlocks</p>
                                    </div>
                                </TooltipContent>
                            </Tooltip>
                        ) : null}

                        {/* Tier Badge - Only show for regular users */}
                        {user && (
                            <Badge variant="outline" className={cn("hidden md:flex gap-1.5 text-xs font-semibold px-2.5 py-1", tierConfig.className)}>
                                <TierIcon className="h-3.5 w-3.5" />
                                {tierConfig.label}
                            </Badge>
                        )}

                        <Separator orientation="vertical" className="hidden md:block h-5" />
                    </>
                )}

                {/* Theme Switcher - Hide on very small screens */}
                <div className="hidden sm:block">
                    <ThemeSwitcher />
                </div>

                {/* Clerk User Button */}
                <UserButton
                    appearance={{
                        elements: {
                            avatarBox: "size-8 md:size-9 ring-2 ring-border ring-offset-2 ring-offset-background",
                        }
                    }}
                />
            </div>
        </div>
    );
}
