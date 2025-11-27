import { requireDbUser } from '@/lib/auth/user';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Building2, Users, Unlock, Clock, ArrowRight, Zap, Rocket, Crown } from 'lucide-react';
import { redirect } from 'next/navigation';
import { UserRole, UserTier } from '@/lib/types/user.type';
import { getDashboardStats } from '@/features/dashboard/actions/dashboard';
import { TIER_LIMITS } from '@/lib/config/env';
import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';
import { MetricCard, SectionCard } from '@/components/ui/section-card';

export default async function DashboardPage() {
    const user = await requireDbUser();

    // Redirect admins to their dashboard
    if (user.role === UserRole.ADMIN) {
        redirect('/admin/dashboard');
    }

    const stats = await getDashboardStats();

    // Calculate tier config from environment variables
    const tierConfig = {
        [UserTier.FREE]: { 
            icon: Zap,
            iconColor: 'blue' as const,
            badgeColor: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
            limit: `${TIER_LIMITS.FREE}/day`,
            value: TIER_LIMITS.FREE
        },
        [UserTier.PRO]: { 
            icon: Rocket,
            iconColor: 'purple' as const,
            badgeColor: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
            limit: `${TIER_LIMITS.PRO}/day`,
            value: TIER_LIMITS.PRO
        },
        [UserTier.ENTERPRISE]: { 
            icon: Crown,
            iconColor: 'amber' as const,
            badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
            limit: `${TIER_LIMITS.ENTERPRISE}/day`,
            value: TIER_LIMITS.ENTERPRISE
        },
    };

    const currentTierConfig = tierConfig[user.tier];
    
    // Calculate usage percentage with safe division
    const usagePercent = user.tier === UserTier.ENTERPRISE || stats.tierLimit === 0
        ? 0 
        : Math.min(100, (stats.unlockedToday / stats.tierLimit) * 100);

    const getUsageColor = (percent: number) => {
        if (percent >= 90) return 'bg-red-500';
        if (percent >= 70) return 'bg-amber-500';
        return 'bg-green-500';
    };

    const TierIcon = currentTierConfig.icon;

    return (
        <div className="space-y-6">
            {/* Welcome Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Welcome back, {user.firstName || 'User'}! 👋</h1>
                    <p className="text-muted-foreground mt-1">
                        Your government contact directory dashboard
                    </p>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-4">
                <MetricCard
                    title="Your Tier"
                    value={user.tier.charAt(0) + user.tier.slice(1).toLowerCase()}
                    description={currentTierConfig.limit}
                    icon={TierIcon}
                    iconColor={currentTierConfig.iconColor}
                />
                <MetricCard
                    title="Unlocks Today"
                    value={user.tier !== UserTier.ENTERPRISE ? `${stats.unlockedToday}/${stats.tierLimit}` : stats.unlockedToday}
                    description={stats.remainingUnlocks === 0 ? 'Daily limit reached' : `${stats.remainingUnlocks} remaining`}
                    icon={Unlock}
                    iconColor="green"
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
                    description="Available to unlock"
                    icon={Users}
                    iconColor="amber"
                />
            </div>

            {/* Usage Meter */}
            {user.tier !== UserTier.ENTERPRISE && (
                <SectionCard
                    title="Daily Usage"
                    icon={Unlock}
                    iconColor="blue"
                    description="Track your daily unlock usage and plan upgrades"
                >
                        <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">Progress</span>
                                <span className="font-medium">
                                    {stats.unlockedToday} / {stats.tierLimit} unlocks
                                </span>
                            </div>
                            <Progress 
                                value={usagePercent} 
                                className="h-2"
                                indicatorClassName={getUsageColor(usagePercent)}
                            />
                            {usagePercent >= 90 && (
                                <div className="flex items-center justify-between pt-2">
                                    <p className="text-sm text-amber-600 dark:text-amber-400">
                                        ⚠️ You&apos;re running low on daily unlocks
                                    </p>
                                    <Button size="sm" variant="outline" asChild>
                                        <Link href="/settings">Upgrade</Link>
                                    </Button>
                                </div>
                            )}
                        </div>
                </SectionCard>
            )}            <div className="grid gap-4 md:grid-cols-2">
                {/* Recent Activity */}
                <SectionCard
                    title="Recent Unlocks"
                    icon={Clock}
                    iconColor="indigo"
                    description="Your latest contact unlocks today"
                >
                        {stats.recentUnlocks.length === 0 ? (
                            <div className="text-center py-8 text-muted-foreground text-sm">
                                No unlocks yet today. Start by browsing contacts!
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {stats.recentUnlocks.map((unlock) => (
                                    <div 
                                        key={unlock.id}
                                        className="flex items-start justify-between border-b pb-3 last:border-0"
                                    >
                                        <div className="space-y-1">
                                            <p className="text-sm font-medium">{unlock.contactName}</p>
                                            <p className="text-xs text-muted-foreground">{unlock.agencyName}</p>
                                        </div>
                                        <span className="text-xs text-muted-foreground">
                                            {formatDistanceToNow(unlock.unlockedAt, { addSuffix: true })}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                </SectionCard>

                {/* Quick Actions */}
                <SectionCard
                    title="Quick Actions"
                    icon={ArrowRight}
                    iconColor="violet"
                    description="Get started with GovConnect"
                >
                    <div className="space-y-3">
                        <Button asChild variant="outline" className="w-full justify-between">
                            <Link href="/agencies">
                                <span className="flex items-center gap-2">
                                    <Building2 className="size-4" />
                                    Browse Agencies
                                </span>
                                <ArrowRight className="size-4" />
                            </Link>
                        </Button>
                        <Button asChild variant="outline" className="w-full justify-between">
                            <Link href="/contacts">
                                <span className="flex items-center gap-2">
                                    <Users className="size-4" />
                                    Contacts Unlocked
                                </span>
                                <ArrowRight className="size-4" />
                            </Link>
                        </Button>
                        {user.tier !== UserTier.ENTERPRISE && (
                            <Button asChild className="w-full justify-between">
                                <Link href="/settings">
                                    <span className="flex items-center gap-2">
                                        <Unlock className="size-4" />
                                        Upgrade Plan
                                    </span>
                                    <ArrowRight className="size-4" />
                                </Link>
                            </Button>
                        )}
                    </div>
                </SectionCard>
            </div>
        </div>
    );
}
