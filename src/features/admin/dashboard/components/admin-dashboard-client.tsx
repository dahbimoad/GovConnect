'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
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
    DollarSign,
    BarChart3,
    Target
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
import { Separator } from '@/components/ui/separator';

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
        <div className="space-y-8">
            {/* Dashboard Header */}
            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
                        <p className="text-muted-foreground mt-1">
                            Monitor platform performance and user activity
                        </p>
                    </div>
                    <Badge variant="outline" className="text-sm gap-2">
                        <Activity className="h-3.5 w-3.5" />
                        Live
                    </Badge>
                </div>
            </div>

            {/* Key Metrics Overview */}
            <div className="space-y-4">
                <div className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-primary" />
                    <h2 className="text-xl font-semibold tracking-tight">Key Metrics</h2>
                </div>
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
            </div>

            <Separator />

            {/* User Analytics Section */}
            <div className="space-y-4">
                <div className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-blue-500" />
                    <h2 className="text-xl font-semibold tracking-tight">User Analytics</h2>
                    <Badge variant="secondary" className="ml-auto">Growth Trends</Badge>
                </div>
                <div className="grid gap-6 md:grid-cols-2">
                    <SectionCard title="User Growth" icon={TrendingUp} iconColor="blue" description="Monthly user registrations">
                        <UserGrowthChart 
                            data={stats.userGrowth}
                            newUsersThisMonth={stats.newUsersThisMonth}
                        />
                    </SectionCard>
                    <SectionCard title="Tier Distribution" icon={PieChart} iconColor="purple" description="Subscription breakdown">
                        <TierDistributionChart data={stats.tierDistribution} />
                    </SectionCard>
                </div>
            </div>

            <Separator />

            {/* Engagement & Activity Section */}
            <div className="space-y-4">
                <div className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-amber-500" />
                    <h2 className="text-xl font-semibold tracking-tight">Engagement & Activity</h2>
                    <Badge variant="secondary" className="ml-auto">Real-time Data</Badge>
                </div>
                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="lg:col-span-2">
                        <SectionCard title="Contact Unlocks" icon={Unlock} iconColor="amber" description="Weekly unlock activity">
                            <UnlockActivityChart 
                                data={stats.unlockActivity}
                                totalUnlocksThisWeek={totalUnlocksThisWeek}
                                topAgencies={stats.topAgenciesByUnlocks}
                                topRegions={stats.topRegionsByUnlocks}
                                unlocksByTier={stats.unlocksByTier}
                            />
                        </SectionCard>
                    </div>
                    <div>
                        <SectionCard title="Recent Activity" icon={Clock} iconColor="indigo" description="Latest user actions">
                            <RecentActivityTimeline 
                                recentUsers={stats.recentUsers}
                                recentUnlocks={stats.recentUnlocks}
                            />
                        </SectionCard>
                    </div>
                </div>
            </div>

            <Separator />

            {/* Geographic Insights Section */}
            <div className="space-y-4">
                <div className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-emerald-500" />
                    <h2 className="text-xl font-semibold tracking-tight">Geographic Insights</h2>
                    <Badge variant="secondary" className="ml-auto">Regional Data</Badge>
                </div>
                <SectionCard title="State Distribution" icon={MapPin} iconColor="emerald" description="Contacts by state">
                    <GeographicDistributionChart data={stats.geographicDistribution} />
                </SectionCard>
            </div>

            <Separator />

            {/* Performance Metrics Section */}
            <div className="space-y-4">
                <div className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-violet-500" />
                    <h2 className="text-xl font-semibold tracking-tight">Performance Metrics</h2>
                    <Badge variant="secondary" className="ml-auto">Platform Health</Badge>
                </div>
                <SectionCard
                    title="Platform Statistics"
                    icon={Activity}
                    iconColor="violet"
                    description="Key performance indicators"
                >
                    <div className="grid gap-6 md:grid-cols-3">
                        <div className="flex flex-col space-y-2 p-4 rounded-lg border bg-card">
                            <span className="text-sm font-medium text-muted-foreground">Active Users Today</span>
                            <span className="text-3xl font-bold tracking-tight">{stats.activeUsersToday}</span>
                            <span className="text-xs text-muted-foreground leading-relaxed">
                                Users who unlocked contacts today
                            </span>
                        </div>
                        <div className="flex flex-col space-y-2 p-4 rounded-lg border bg-card">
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
                        <div className="flex flex-col space-y-2 p-4 rounded-lg border bg-card">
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
                </SectionCard>
            </div>

            <Separator />

            {/* Revenue Section */}
            <div className="space-y-4">
                <div className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-green-500" />
                    <h2 className="text-xl font-semibold tracking-tight">Revenue Analytics</h2>
                    <Badge variant="secondary" className="ml-auto">Coming Soon</Badge>
                </div>
                <SectionCard title="Revenue Dashboard" icon={DollarSign} iconColor="green" description="Financial performance tracking">
                    <RevenuePlaceholder />
                </SectionCard>
            </div>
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

