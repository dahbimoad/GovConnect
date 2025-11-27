'use client';

import { useUserStats } from '../hooks/use-settings';
import {
  TrendingUp,
  Calendar,
  Building2,
  Unlock,
  BarChart3,
} from 'lucide-react';
import { format } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';
import { SectionCard, MetricCard } from '@/components/ui/section-card';

export function StatsSection() {
  const { data: response, isLoading } = useUserStats();

  const stats = response?.status === 'SUCCESS' ? response.data : null;

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="rounded-lg border bg-card p-6 space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-16" />
            <Skeleton className="h-3 w-20" />
          </div>
        ))}
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-4">
        <MetricCard
          title="Total Unlocks"
          value={stats.totalUnlocks}
          description="All time"
          icon={Unlock}
          iconColor="blue"
        />
        <MetricCard
          title="Agencies"
          value={stats.uniqueAgencies}
          description="Unique agencies"
          icon={Building2}
          iconColor="purple"
        />
        <MetricCard
          title="Last 7 Days"
          value={stats.last7DaysUnlocks}
          description="Recent activity"
          icon={TrendingUp}
          iconColor="green"
        />
        <MetricCard
          title="Last 30 Days"
          value={stats.last30DaysUnlocks}
          description="Monthly usage"
          icon={Calendar}
          iconColor="indigo"
        />
      </div>
      {stats.firstUnlockDate && (
        <div className="rounded-lg border bg-muted/30 p-4">
          <p className="text-sm text-muted-foreground">
            First unlock on {format(new Date(stats.firstUnlockDate), 'MMMM dd, yyyy')}
          </p>
        </div>
      )}
    </div>
  );
}
