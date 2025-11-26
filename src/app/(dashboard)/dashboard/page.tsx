import { requireDbUser } from '@/lib/auth/user';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Building2, Users, Unlock, Clock, ArrowRight } from 'lucide-react';
import { redirect } from 'next/navigation';
import { UserRole, UserTier } from '@/lib/types/user.type';
import { getDashboardStats } from '@/features/dashboard/actions/dashboard';
import { TIER_LIMITS } from '@/lib/config/env';
import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';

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
            icon: '⚡', 
            color: 'text-blue-500', 
            limit: `${TIER_LIMITS.FREE}/day`,
            value: TIER_LIMITS.FREE
        },
        [UserTier.PRO]: { 
            icon: '🚀', 
            color: 'text-purple-500', 
            limit: `${TIER_LIMITS.PRO}/day`,
            value: TIER_LIMITS.PRO
        },
        [UserTier.ENTERPRISE]: { 
            icon: '👑', 
            color: 'text-amber-500', 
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

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Welcome back, {user.firstName || 'User'}!</h1>
                <p className="text-muted-foreground mt-2">
                    Your government contact directory dashboard
                </p>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Your Tier</CardTitle>
                        <span className="text-2xl">{currentTierConfig.icon}</span>
                    </CardHeader>
                    <CardContent>
                        <div className={`text-2xl font-bold ${currentTierConfig.color}`}>
                            {user.tier}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {currentTierConfig.limit}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Unlocks Today</CardTitle>
                        <Unlock className="size-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {stats.unlockedToday}
                            {user.tier !== UserTier.ENTERPRISE && (
                                <span className="text-muted-foreground text-base font-normal">
                                    /{stats.tierLimit}
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {stats.remainingUnlocks === 0 
                                ? 'Daily limit reached' 
                                : `${stats.remainingUnlocks} remaining`}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Agencies</CardTitle>
                        <Building2 className="size-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalAgencies}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Government agencies
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Contacts</CardTitle>
                        <Users className="size-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalContacts}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Available to unlock
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Usage Meter */}
            {user.tier !== UserTier.ENTERPRISE && (
                <Card>
                    <CardHeader>
                        <CardTitle>Daily Usage</CardTitle>
                        <CardDescription>
                            Track your daily unlock usage and plan upgrades
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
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
                    </CardContent>
                </Card>
            )}

            <div className="grid gap-4 md:grid-cols-2">
                {/* Recent Activity */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Clock className="size-4" />
                            Recent Unlocks
                        </CardTitle>
                        <CardDescription>
                            Your latest contact unlocks today
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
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
                    </CardContent>
                </Card>

                {/* Quick Actions */}
                <Card>
                    <CardHeader>
                        <CardTitle>Quick Actions</CardTitle>
                        <CardDescription>
                            Get started with GovConnect
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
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
                                    Unlock Contacts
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
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
