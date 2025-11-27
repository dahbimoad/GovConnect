'use client';

import Image from "next/image";
import { Shield, Zap, Rocket, Crown } from "lucide-react";

import DashboardNavItems from "@/components/dashboard-nav-items";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import ThemeSwitcher from "./theme-switcher";
import { useDbUser } from "@/hooks/use-db-user";
import { UserRole, UserTier } from "@prisma/client";
import { cn } from "@/lib/utils";

export default function AppSidebar() {
    const { data: user } = useDbUser();
    
    // Determine styling based on role and tier
    const isAdmin = user?.role === UserRole.ADMIN;
    const tier = user?.tier;
    
    // Sidebar styling variants
    const getSidebarStyle = () => {
        if (isAdmin) {
            return {
                className: "border-r-2 border-blue-500/20 bg-gradient-to-b from-blue-500/5 to-transparent",
                headerGlow: "shadow-[0_0_15px_rgba(59,130,246,0.1)]",
                badge: {
                    icon: Shield,
                    label: "Admin",
                    className: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
                },
            };
        }
        
        switch (tier) {
            case UserTier.ENTERPRISE:
                return {
                    className: "border-r-2 border-amber-500/20 bg-gradient-to-b from-amber-500/5 to-transparent",
                    headerGlow: "shadow-[0_0_15px_rgba(245,158,11,0.1)]",
                    badge: {
                        icon: Crown,
                        label: "Enterprise",
                        className: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
                    },
                };
            case UserTier.PRO:
                return {
                    className: "border-r-2 border-purple-500/20 bg-gradient-to-b from-purple-500/5 to-transparent",
                    headerGlow: "shadow-[0_0_15px_rgba(168,85,247,0.1)]",
                    badge: {
                        icon: Rocket,
                        label: "Pro",
                        className: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
                    },
                };
            default: // FREE
                return {
                    className: "border-r",
                    headerGlow: "",
                    badge: {
                        icon: Zap,
                        label: "Free",
                        className: "bg-muted text-muted-foreground border-border",
                    },
                };
        }
    };
    
    const style = getSidebarStyle();
    const BadgeIcon = style.badge.icon;
    
    return (
        <Sidebar collapsible="icon" className={style.className}>
            <SidebarHeader className={cn("border-b border-sidebar-border px-4 h-[57px] flex items-center", style.headerGlow)}>
                <SidebarMenu>
                    <SidebarMenuItem className="list-none">
                        <div className="flex items-center gap-2 group-data-[collapsible=icon]:justify-center">
                            {/* Light mode logo */}
                            <Image
                                src="/logo.svg"
                                alt="GovConnect"
                                width={140}
                                height={32}
                                className="h-7 w-auto group-data-[collapsible=icon]:hidden dark:hidden"
                                priority
                            />
                            {/* Dark mode logo */}
                            <Image
                                src="/logo-dark.svg"
                                alt="GovConnect"
                                width={140}
                                height={32}
                                className="hidden h-7 w-auto group-data-[collapsible=icon]:hidden dark:block"
                                priority
                            />
                            {/* Icon only when collapsed */}
                            <Image
                                src="/icon.svg"
                                alt="GovConnect"
                                width={32}
                                height={32}
                                className="hidden h-7 w-7 group-data-[collapsible=icon]:block"
                                priority
                            />
                        </div>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="px-3 py-4">
                <SidebarGroup>
                    <SidebarGroupLabel className="px-2 text-xs font-semibold text-sidebar-foreground/70 mb-2">
                        Navigation
                    </SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu className="gap-1">
                            <DashboardNavItems />
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="mt-auto p-4">
                <div className="flex items-center justify-between gap-3 group-data-[collapsible=icon]:justify-center">
                    {/* Tier/Role Badge */}
                    {user && (
                        <Badge 
                            variant="outline" 
                            className={cn(
                                "gap-1.5 text-xs font-semibold group-data-[collapsible=icon]:hidden",
                                style.badge.className
                            )}
                        >
                            <BadgeIcon className="h-3.5 w-3.5" />
                            {style.badge.label}
                        </Badge>
                    )}
                    
                    {/* Theme Switcher */}
                    <ThemeSwitcher />
                </div>
            </SidebarFooter>
        </Sidebar>
    );
}
