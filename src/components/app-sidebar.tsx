import Image from "next/image";
import Link from "next/link";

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

export default function AppSidebar() {
    return (
        <Sidebar className="rounded-full border-none py-2">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem className="rounded-md">
                        <Link
                            href="/"
                            className="flex items-center group-data-[collapsible=icon]:justify-center"
                        >
                            {/* Light mode logo */}
                            <Image
                                src="/logo.svg"
                                alt="GovConnect"
                                width={160}
                                height={36}
                                className="h-9 w-auto group-data-[collapsible=icon]:hidden dark:hidden"
                                priority
                            />
                            {/* Dark mode logo */}
                            <Image
                                src="/logo-dark.svg"
                                alt="GovConnect"
                                width={160}
                                height={36}
                                className="hidden h-9 w-auto group-data-[collapsible=icon]:hidden dark:block"
                                priority
                            />
                            {/* Icon only when collapsed */}
                            <Image
                                src="/icon.svg"
                                alt="GovConnect"
                                width={36}
                                height={36}
                                className="hidden h-9 w-9 group-data-[collapsible=icon]:block"
                                priority
                            />
                        </Link>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>Main</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            <DashboardNavItems />
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>
            <SidebarFooter>
                <SidebarMenu>
                    <SidebarMenuItem></SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    );
}
