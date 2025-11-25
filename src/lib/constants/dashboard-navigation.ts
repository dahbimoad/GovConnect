import { LayoutDashboard, Building2, Users, Settings, UserCog } from 'lucide-react';
import { TabInterface } from '../types/tab.interface';
import { UserRole } from '../types/user.type';

export const DASHBOARD_NAVIGATION: TabInterface[] = [
    {
        title: 'Dashboard',
        url: '/dashboard',
        icon: LayoutDashboard,
    },
    {
        title: 'Agencies',
        url: '/agencies',
        icon: Building2,
    },
    {
        title: 'Contacts',
        url: '/contacts',
        icon: Users,
    },
    {
        title: 'Settings',
        url: '/settings',
        icon: Settings,
    },
];

// Admin users see different routes via dynamic routing
export const ADMIN_DASHBOARD_NAVIGATION: TabInterface[] = [
    {
        title: 'Admin Dashboard',
        url: '/admin/dashboard',
        icon: LayoutDashboard,
        roles: [UserRole.ADMIN],
    },
    {
        title: 'User Management',
        url: '/admin/users',
        icon: UserCog,
        roles: [UserRole.ADMIN],
    },
    {
        title: 'All Agencies',
        url: '/admin/agencies',
        icon: Building2,
        roles: [UserRole.ADMIN],
    },
    {
        title: 'All Contacts',
        url: '/admin/contacts',
        icon: Users,
        roles: [UserRole.ADMIN],
    },
    {
        title: 'Settings',
        url: '/settings',
        icon: Settings,
    },
];