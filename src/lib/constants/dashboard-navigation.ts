import { LayoutDashboard, Building2, Users, Settings } from 'lucide-react';
import { TabInterface } from '../types/tab.interface';

// TODO: Update navigation when implementing features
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