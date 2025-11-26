import { Suspense } from 'react';
import { requireDbUser } from '@/lib/auth/user';
import { getDailyUsage } from '@/features/usage/actions/usage';
import { Settings as SettingsIcon } from 'lucide-react';
import { AccountSection } from '@/features/settings/components/account-section';
import { SubscriptionSection } from '@/components/subscription-section';
import { StatsSection } from '@/features/settings/components/stats-section';
import { UsageHistorySection } from '@/features/settings/components/usage-history-section';
import { FutureSettingsSection } from '@/features/settings/components/future-settings-section';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

function SettingsLoadingSkeleton() {
    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-48" />
                    <Skeleton className="h-4 w-64 mt-2" />
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <Skeleton className="h-20 w-full" />
                        <Skeleton className="h-20 w-full" />
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

export default async function SettingsPage() {
    const user = await requireDbUser();
    const usageResponse = await getDailyUsage();
    
    const usage = usageResponse.status === 'SUCCESS' ? usageResponse.data : {
        unlockCount: 0,
        limit: 50,
        remaining: 50,
        date: new Date(),
    };

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <SettingsIcon className="h-6 w-6 text-primary" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
                    <p className="text-muted-foreground">
                        Manage your account, subscription, and preferences
                    </p>
                </div>
            </div>

            {/* Account Section */}
            <AccountSection user={user} />

            {/* Subscription & Plan */}
            <SubscriptionSection
                currentTier={user.tier}
                unlockCount={usage.unlockCount}
                limit={usage.limit}
            />

            {/* Statistics */}
            <Suspense fallback={<SettingsLoadingSkeleton />}>
                <StatsSection />
            </Suspense>

            {/* Usage History */}
            <Suspense fallback={<SettingsLoadingSkeleton />}>
                <UsageHistorySection />
            </Suspense>

            {/* Future Settings */}
            <FutureSettingsSection />
        </div>
    );
}
