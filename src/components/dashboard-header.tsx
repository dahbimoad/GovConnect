"use client";

import { UserButton } from "@clerk/nextjs";
import { Command, Zap, Rocket, Crown, Loader2 } from "lucide-react";

import DashboardBreadcrumb from "@/components/dashboard-breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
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
        <div className="flex items-center justify-between">
            <div className="flex w-fit items-center gap-2 overflow-hidden transition-all duration-300">
                <TooltipProvider>
                    <Tooltip delayDuration={100}>
                        <TooltipTrigger asChild>
                            <SidebarTrigger className="hover:bg-brand/10 hover:text-brand rounded-lg" />
                        </TooltipTrigger>
                        <TooltipContent side="bottom" align="start" className="flex items-center gap-2 py-2">
                            <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono font-medium text-muted-foreground opacity-100">
                                <Command className="size-3" />B
                            </kbd>
                            Toggle Sidebar
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
                <Separator orientation="vertical" className="h-6 bg-border" />
                <DashboardBreadcrumb />
            </div>

            <div className="flex items-center gap-3">
                {/* Usage Stats - Only show for regular users */}
                {!isAdmin && (
                    <>
                        {isLoadingUsage ? (
                            <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-muted">
                                <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
                                <span className="text-sm text-muted-foreground">Loading...</span>
                            </div>
                        ) : usageData ? (
                            <TooltipProvider>
                                <Tooltip delayDuration={100}>
                                    <TooltipTrigger asChild>
                                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-muted/50 border border-border hover:bg-muted transition-colors cursor-default">
                                            <span className={cn("text-sm font-semibold tabular-nums", getUsageColor())}>
                                                {usageData.remaining}
                                            </span>
                                            <span className="text-sm text-muted-foreground">/</span>
                                            <span className="text-sm text-muted-foreground tabular-nums">
                                                {usageData.limit}
                                            </span>
                                            <span className="text-xs text-muted-foreground">unlocks</span>
                                        </div>
                                    </TooltipTrigger>
                                    <TooltipContent side="bottom">
                                        <div className="text-xs space-y-1">
                                            <p className="font-semibold">Daily Usage</p>
                                            <p>Used: {usageData.unlockCount} unlocks today</p>
                                            <p>Remaining: {usageData.remaining} unlocks</p>
                                        </div>
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        ) : null}

                        {/* Tier Badge - Only show for regular users */}
                        {user && (
                            <Badge variant="outline" className={cn("gap-1.5 font-semibold", tierConfig.className)}>
                                <TierIcon className="h-3.5 w-3.5" />
                                {tierConfig.label}
                            </Badge>
                        )}

                        <Separator orientation="vertical" className="h-6 bg-border" />
                    </>
                )}

                {/* Theme Switcher */}
                <ThemeSwitcher />

                {/* Clerk User Button */}
                <UserButton
                    appearance={{
                        elements: {
                            avatarBox: "size-10"
                        }
                    }}
                />
            </div>
        </div>
    );
}
