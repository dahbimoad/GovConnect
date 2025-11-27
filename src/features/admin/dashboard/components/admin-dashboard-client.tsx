'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { 
    Shield, 
    Users, 
    Building2, 
    Contact, 
    Unlock, 
    Activity,
    TrendingUp,
    AlertCircle,
    PieChart,
    Clock,
    MapPin,
    DollarSign
} from 'lucide-react';
import { useAdminDashboardStats } from '../hooks/use-admin-dashboard';
import { UserGrowthChart } from './user-growth-chart';
import { TierDistributionChart } from './tier-distribution-chart';
import { UnlockActivityChart } from './unlock-activity-chart';
import { RecentActivityTimeline } from './recent-activity-timeline';
import { GeographicDistributionChart } from './geographic-distribution-chart';
import { RevenuePlaceholder } from './revenue-placeholder';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { MetricCard, SectionCard } from '@/components/ui/section-card';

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
            {/* Key Metrics Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <MetricCard
                    title="Total Users"
                    value={stats.totalUsers}
                    icon={Users}
                    iconColor="blue"
                    trend={
                        <div className="flex items-center gap-1.5">
                            <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                                +{stats.newUsersThisMonth}
                            </span>
                            <span className="text-muted-foreground">this month</span>
                        </div>
                    }
                />

                <MetricCard
                    title="Agencies"
                    value={stats.totalAgencies}
                    description="Government agencies"
                    icon={Building2}
                    iconColor="purple"
                />

                <MetricCard
                    title="Contacts"
                    value={stats.totalContacts}
                    description="Available contacts"
                    icon={Contact}
                    iconColor="indigo"
                />

                <MetricCard
                    title="Total Unlocks"
                    value={stats.totalUnlocks}
                    icon={Unlock}
                    iconColor="amber"
                    trend={
                        <div className="flex items-center gap-1.5">
                            <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                                +{stats.unlocksThisMonth}
                            </span>
                            <span className="text-muted-foreground">this month</span>
                        </div>
                    }
                />
            </div>

            {/* Charts Row 1: User Growth & Tier Distribution */}
            <div className="grid gap-6 md:grid-cols-2">
                <SectionCard title="User Growth" icon={Users} iconColor="blue">
                    <UserGrowthChart 
                        data={stats.userGrowth}
                        newUsersThisMonth={stats.newUsersThisMonth}
                    />
                </SectionCard>
                <SectionCard title="Tier Distribution" icon={PieChart} iconColor="purple">
                    <TierDistributionChart data={stats.tierDistribution} />
                </SectionCard>
            </div>            {/* Charts Row 2: Unlock Activity & Recent Activity */}
            <div className="grid gap-6 md:grid-cols-2">
                <SectionCard title="Contact Unlocks" icon={Unlock} iconColor="amber">
                    <UnlockActivityChart 
                        data={stats.unlockActivity}
                        totalUnlocksThisWeek={totalUnlocksThisWeek}
                        topAgencies={stats.topAgenciesByUnlocks}
                        topRegions={stats.topRegionsByUnlocks}
                        unlocksByTier={stats.unlocksByTier}
                    />
                </SectionCard>
                <SectionCard title="Recent Activity" icon={Clock} iconColor="indigo">
                    <RecentActivityTimeline 
                        recentUsers={stats.recentUsers}
                        recentUnlocks={stats.recentUnlocks}
                    />
                </SectionCard>
            </div>

            {/* Charts Row 3: Geographic Distribution */}
            <div className="grid gap-6 md:grid-cols-1">
                <SectionCard title="Geographic Distribution" icon={MapPin} iconColor="emerald">
                    <GeographicDistributionChart data={stats.geographicDistribution} />
                </SectionCard>
            </div>

            {/* Revenue Dashboard - Coming Soon */}
            <SectionCard title="Revenue Analytics" icon={DollarSign} iconColor="green">
                <RevenuePlaceholder />
            </SectionCard>

            {/* Additional Stats Card */}
            <SectionCard
                title="Platform Performance"
                icon={Activity}
                iconColor="violet"
            >
                <CardContent>
                    <div className="grid gap-6 md:grid-cols-3">
                        <div className="flex flex-col space-y-2">
                            <span className="text-sm font-medium text-muted-foreground">Active Users Today</span>
                            <span className="text-3xl font-bold tracking-tight">{stats.activeUsersToday}</span>
                            <span className="text-xs text-muted-foreground leading-relaxed">
                                Users who unlocked contacts today
                            </span>
                        </div>
                        <div className="flex flex-col space-y-2">
                            <span className="text-sm font-medium text-muted-foreground">Avg Unlocks/User</span>
                            <span className="text-3xl font-bold tracking-tight">
                                {stats.totalUsers > 0 
                                    ? Math.round(stats.totalUnlocks / stats.totalUsers)
                                    : 0}
                            </span>
                            <span className="text-xs text-muted-foreground leading-relaxed">
                                Average per registered user
                            </span>
                        </div>
                        <div className="flex flex-col space-y-2">
                            <span className="text-sm font-medium text-muted-foreground">Contacts per Agency</span>
                            <span className="text-3xl font-bold tracking-tight">
                                {stats.totalAgencies > 0 
                                    ? Math.round(stats.totalContacts / stats.totalAgencies)
                                    : 0}
                            </span>
                            <span className="text-xs text-muted-foreground leading-relaxed">
                                Average per agency
                            </span>
                        </div>
                    </div>
                </CardContent>
            </SectionCard>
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

