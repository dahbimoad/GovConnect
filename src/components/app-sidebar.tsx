'use client';

import Image from "next/image";
import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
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
    
    // Determine home URL based on user role
    const homeUrl = isAdmin ? '/admin/dashboard' : '/dashboard';
    
    return (
        <Sidebar collapsible="icon" className={style.className}>
            <SidebarHeader className={cn("border-b border-sidebar-border", style.headerGlow)}>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <Link
                            href={homeUrl}
                            className="flex items-center gap-2 px-2 py-3 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-2 hover:bg-sidebar-accent rounded-md transition-colors"
                            title="Go to Dashboard"
                        >
                            {/* Light mode logo */}
                            <Image
                                src="/logo.svg"
                                alt="GovConnect"
                                width={140}
                                height={32}
                                className="h-8 w-auto group-data-[collapsible=icon]:hidden dark:hidden"
                                priority
                            />
                            {/* Dark mode logo */}
                            <Image
                                src="/logo-dark.svg"
                                alt="GovConnect"
                                width={140}
                                height={32}
                                className="hidden h-8 w-auto group-data-[collapsible=icon]:hidden dark:block"
                                priority
                            />
                            {/* Icon only when collapsed */}
                            <Image
                                src="/icon.svg"
                                alt="GovConnect"
                                width={32}
                                height={32}
                                className="hidden h-8 w-8 group-data-[collapsible=icon]:block"
                                priority
                            />
                        </Link>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="px-2">
                <SidebarGroup>
                    <div className="flex items-center justify-between px-2 mb-2">
                        <SidebarGroupLabel className="text-xs font-semibold text-sidebar-foreground/70">
                            Navigation
                        </SidebarGroupLabel>
                        {/* Tier/Role Badge */}
                        {user && (
                            <Badge 
                                variant="outline" 
                                className={cn(
                                    "gap-1 text-xs font-semibold group-data-[collapsible=icon]:hidden",
                                    style.badge.className
                                )}
                            >
                                <BadgeIcon className="h-3 w-3" />
                                {style.badge.label}
                            </Badge>
                        )}
                    </div>
                    <SidebarGroupContent>
                        <SidebarMenu className="gap-1">
                            <DashboardNavItems />
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="border-t border-sidebar-border mt-auto">
                <SidebarMenu>
                    <SidebarMenuItem className="px-2 py-2">
                        <div className="flex items-center justify-between gap-2 group-data-[collapsible=icon]:justify-center">
                            <div className="flex items-center gap-2 group-data-[collapsible=icon]:hidden">
                                <UserButton
                                    appearance={{
                                        elements: {
                                            avatarBox: "h-8 w-8",
                                        },
                                    }}
                                />
                                <div className="flex flex-col text-sm">
                                    <span className="font-medium text-sidebar-foreground">Account</span>
                                    <span className="text-xs text-sidebar-foreground/70">Manage profile</span>
                                </div>
                            </div>
                            <div className="hidden group-data-[collapsible=icon]:block">
                                <UserButton
                                    appearance={{
                                        elements: {
                                            avatarBox: "h-8 w-8",
                                        },
                                    }}
                                />
                            </div>
                            <div className="group-data-[collapsible=icon]:hidden">
                                <ThemeSwitcher />
                            </div>
                        </div>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    );
}
