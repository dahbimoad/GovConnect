import { Building2, Users, Settings, UserCog } from 'lucide-react';
import { TabInterface } from '../types/tab.interface';
import { UserRole } from '../types/user.type';

/**
 * Regular user navigation
 * Note: Home icon in sidebar header goes to /dashboard
 */
export const DASHBOARD_NAVIGATION: TabInterface[] = [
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
 * Note: Home icon in sidebar header goes to /admin/dashboard
 */
export const ADMIN_DASHBOARD_NAVIGATION: TabInterface[] = [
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
        title: 'Admin Settings',
        url: '/admin/settings',
        icon: Settings,
        roles: [UserRole.ADMIN],
    },
];