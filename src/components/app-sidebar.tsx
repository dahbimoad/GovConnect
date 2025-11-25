import Image from "next/image";
import Link from "next/link";
import { UserButton } from "@clerk/nextjs";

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
import ThemeSwitcher from "./theme-switcher";

export default function AppSidebar() {
    return (
        <Sidebar collapsible="icon" className="border-r">
            <SidebarHeader className="border-b border-sidebar-border">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <Link
                            href="/"
                            className="flex items-center gap-2 px-2 py-3 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-2"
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
                    <SidebarGroupLabel className="px-2 text-xs font-semibold text-sidebar-foreground/70">
                        Navigation
                    </SidebarGroupLabel>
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
