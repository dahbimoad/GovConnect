import { LayoutDashboard, Building2, Users, Settings, UserCog } from 'lucide-react';
import { TabInterface } from '../types/tab.interface';
import { UserRole } from '../types/user.type';

/**
 * Regular user navigation
 */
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

/**
 * Admin navigation
 */
export const ADMIN_DASHBOARD_NAVIGATION: TabInterface[] = [
    {
        title: 'Dashboard',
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
        title: 'Agencies',
        url: '/admin/agencies',
        icon: Building2,
        roles: [UserRole.ADMIN],
    },
    {
        title: 'Contacts',
        url: '/admin/contacts',
        icon: Users,
        roles: [UserRole.ADMIN],
    },
    {
        title: 'Settings',
        url: '/admin/settings',
        icon: Settings,
        roles: [UserRole.ADMIN],
    },
];