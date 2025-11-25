"use client";

import { UserButton } from "@clerk/nextjs";
import { Command } from "lucide-react";

import DashboardBreadcrumb from "@/components/dashboard-breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import ThemeSwitcher from "./theme-switcher";

export default function DashboardHeader() {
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

            <div className="flex items-center gap-2">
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
