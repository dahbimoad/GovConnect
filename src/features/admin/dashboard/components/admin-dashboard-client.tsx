'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
    Shield, 
    Users, 
    Building2, 
    Contact, 
    Unlock, 
    Activity,
    TrendingUp,
    AlertCircle
} from 'lucide-react';
import { useAdminDashboardStats } from '../hooks/use-admin-dashboard';
import { UserGrowthChart } from './user-growth-chart';
import { TierDistributionChart } from './tier-distribution-chart';
import { UnlockActivityChart } from './unlock-activity-chart';
import { RecentActivityTimeline } from './recent-activity-timeline';
import { GeographicDistributionChart } from './geographic-distribution-chart';
import { RevenuePlaceholder } from './revenue-placeholder';
import { Alert, AlertDescription } from '@/components/ui/alert';

export function AdminDashboardClient() {
    const { data: stats, isLoading, error } = useAdminDashboardStats();

    if (error) {
        return (
            <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                    Failed to load dashboard statistics. Please try again later.
                </AlertDescription>
            </Alert>
        );
    }

    if (isLoading || !stats) {
        return <DashboardLoadingSkeleton />;
    }

    const totalUnlocksThisWeek = stats.unlockActivity.reduce((sum, day) => sum + day.unlocks, 0);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
                    <div className="rounded-lg bg-orange-500/10 p-2">
                        <Shield className="h-7 w-7 text-orange-600 dark:text-orange-400" />
                    </div>
                    Admin Dashboard
                </h1>
                <p className="text-muted-foreground mt-2">
                    Comprehensive system overview and analytics
                </p>
            </div>

            {/* Key Metrics Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {/* Total Users */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalUsers}</div>
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                            <TrendingUp className="h-3 w-3 text-green-600" />
                            <span className="text-green-600 font-medium">
                                +{stats.newUsersThisMonth}
                            </span>
                            <span>this month</span>
                        </p>
                    </CardContent>
                </Card>

                {/* Total Agencies */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Agencies</CardTitle>
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalAgencies}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Government agencies
                        </p>
                    </CardContent>
                </Card>

                {/* Total Contacts */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Contacts</CardTitle>
                        <Contact className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalContacts.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Available contacts
                        </p>
                    </CardContent>
                </Card>

                {/* Total Unlocks */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Unlocks</CardTitle>
                        <Unlock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalUnlocks.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                            <TrendingUp className="h-3 w-3 text-green-600" />
                            <span className="text-green-600 font-medium">
                                +{stats.unlocksThisMonth}
                            </span>
                            <span>this month</span>
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Charts Row 1: User Growth & Tier Distribution */}
            <div className="grid gap-6 md:grid-cols-2">
                <UserGrowthChart 
                    data={stats.userGrowth} 
                    newUsersThisMonth={stats.newUsersThisMonth}
                />
                <TierDistributionChart data={stats.tierDistribution} />
            </div>

            {/* Charts Row 2: Unlock Activity & Recent Activity */}
            <div className="grid gap-6 md:grid-cols-2">
                <UnlockActivityChart 
                    data={stats.unlockActivity}
                    totalUnlocksThisWeek={totalUnlocksThisWeek}
                    topAgencies={stats.topAgenciesByUnlocks}
                    topRegions={stats.topRegionsByUnlocks}
                    unlocksByTier={stats.unlocksByTier}
                />
                <RecentActivityTimeline 
                    recentUsers={stats.recentUsers}
                    recentUnlocks={stats.recentUnlocks}
                />
            </div>

            {/* Charts Row 3: Geographic Distribution */}
            <div className="grid gap-6 md:grid-cols-1">
                <GeographicDistributionChart data={stats.geographicDistribution} />
            </div>

            {/* Revenue Dashboard - Coming Soon */}
            <RevenuePlaceholder />

            {/* Additional Stats Card */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Activity className="h-5 w-5 text-primary" />
                        Platform Performance
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-4 md:grid-cols-3">
                        <div className="flex flex-col">
                            <span className="text-sm font-medium text-muted-foreground">Active Users Today</span>
                            <span className="text-3xl font-bold mt-1">{stats.activeUsersToday}</span>
                            <span className="text-xs text-muted-foreground mt-1">
                                Users who unlocked contacts today
                            </span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm font-medium text-muted-foreground">Avg Unlocks/User</span>
                            <span className="text-3xl font-bold mt-1">
                                {stats.totalUsers > 0 
                                    ? Math.round(stats.totalUnlocks / stats.totalUsers)
                                    : 0}
                            </span>
                            <span className="text-xs text-muted-foreground mt-1">
                                Average per registered user
                            </span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm font-medium text-muted-foreground">Contacts per Agency</span>
                            <span className="text-3xl font-bold mt-1">
                                {stats.totalAgencies > 0 
                                    ? Math.round(stats.totalContacts / stats.totalAgencies)
                                    : 0}
                            </span>
                            <span className="text-xs text-muted-foreground mt-1">
                                Average per agency
                            </span>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

function DashboardLoadingSkeleton() {
    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="space-y-2">
                <Skeleton className="h-10 w-80" />
                <Skeleton className="h-5 w-96" />
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                    <Card key={i}>
                        <CardContent className="pt-6">
                            <Skeleton className="h-4 w-24 mb-2" />
                            <Skeleton className="h-8 w-16 mb-1" />
                            <Skeleton className="h-3 w-32" />
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Charts */}
            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardContent className="pt-6">
                        <Skeleton className="h-[320px]" />
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <Skeleton className="h-[320px]" />
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardContent className="pt-6">
                        <Skeleton className="h-[320px]" />
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <Skeleton className="h-[320px]" />
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

