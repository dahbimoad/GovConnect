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
                            className="flex items-center group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:size-10!"
                        >
                            <Image
                                src="/logo/logo-complete-4.svg"
                                alt="logo"
                                width={200}
                                height={100}
                                className="h-auto"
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
