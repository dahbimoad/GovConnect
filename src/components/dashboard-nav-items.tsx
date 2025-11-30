'use client';

import { useMemo } from 'react';
import Link, { useLinkStatus } from 'next/link';
import { usePathname } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useDbUser } from '@/hooks/use-db-user';

import { DASHBOARD_NAVIGATION, ADMIN_DASHBOARD_NAVIGATION } from '@/lib/constants/dashboard-navigation';
import { cn } from '@/lib/utils';
import { UserRole } from '@/lib/types/user.type';
import {
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubItem,
    useSidebar,
} from './ui/sidebar';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from './ui/collapsible';

export default function DashboardNavItems() {
    const { data: user, isLoading } = useDbUser();
    const { pending } = useLinkStatus();
    const pathname = usePathname();
    const { isMobile, setOpenMobile } = useSidebar();
    
    // Close mobile sidebar on navigation
    const handleLinkClick = () => {
        if (isMobile) {
            setOpenMobile(false);
        }
    };

    // Show different navigation based on role
    const tabs = useMemo(() => {
        if (isLoading || !user) return [];
        
        // Admin gets admin navigation
        if (user.role === UserRole.ADMIN) {
            return ADMIN_DASHBOARD_NAVIGATION;
        }
        
        // Regular users get standard navigation
        return DASHBOARD_NAVIGATION;
    }, [user, isLoading]);

    return (
        tabs &&
        tabs.map((item) =>
            item.children ? (
                <Collapsible
                    key={item.title}
                    defaultOpen
                    className="group/collapsible"
                >
                    <SidebarMenuItem>
                        <CollapsibleTrigger asChild>
                            <SidebarMenuButton className="hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground transition-colors">
                                <item.icon
                                    className={cn(
                                        'size-4 transition-colors',
                                        (pathname === item.url || pathname?.startsWith(item.url + '/')) && 'text-primary'
                                    )}
                                />
                                <span className="font-medium">{item.title}</span>
                            </SidebarMenuButton>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                            {item.children.map((child) => (
                                <SidebarMenuSub key={child.title}>
                                    <SidebarMenuSubItem>
                                        <SidebarMenuButton
                                            asChild
                                            isActive={pathname === child.url || pathname?.startsWith(child.url + '/')}
                                            tooltip={child.title}
                                            className="hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground transition-colors pl-8"
                                        >
                                            <Link
                                                href={child.url}
                                                prefetch={false}
                                                onClick={handleLinkClick}
                                            >
                                                <child.icon
                                                    className={cn(
                                                        'size-4 transition-colors',
                                                        (pathname === child.url || pathname?.startsWith(child.url + '/')) && 'text-primary'
                                                    )}
                                                />
                                                <span
                                                    className={cn(
                                                        'font-medium',
                                                        (pathname === child.url || pathname?.startsWith(child.url + '/')) && 'text-primary'
                                                    )}
                                                >
                                                    {child.title}
                                                </span>
                                                {pending && (
                                                    <Loader2 className="size-4 text-primary animate-spin ml-auto" />
                                                )}
                                            </Link>
                                        </SidebarMenuButton>
                                    </SidebarMenuSubItem>
                                </SidebarMenuSub>
                            ))}
                        </CollapsibleContent>
                    </SidebarMenuItem>
                </Collapsible>
            ) : (
                <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                        asChild
                        isActive={pathname === item.url || pathname?.startsWith(item.url + '/')}
                        tooltip={item.title}
                        className="hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground transition-colors"
                    >
                        <Link href={item.url} as={item.url} prefetch={false} onClick={handleLinkClick}>
                            <item.icon
                                className={cn(
                                    'size-4 transition-colors',
                                    (pathname === item.url || pathname?.startsWith(item.url + '/')) && 'text-primary'
                                )}
                            />
                            <span
                                className={cn(
                                    'font-medium',
                                    (pathname === item.url || pathname?.startsWith(item.url + '/')) && 'text-primary'
                                )}
                            >
                                {item.title}
                            </span>
                            {pending && (
                                <Loader2 className="size-4 text-primary animate-spin ml-auto" />
                            )}
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            )
        )
    );
}
