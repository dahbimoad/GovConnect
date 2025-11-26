'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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

export function StatsSection() {
  const { data: response, isLoading } = useUserStats();

  const stats = response?.status === 'SUCCESS' ? response.data : null;

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Your Statistics
          </CardTitle>
          <CardDescription>All-time usage overview</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-3 w-24" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!stats) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
          Your Statistics
        </CardTitle>
        <CardDescription>All-time usage overview</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Unlocks */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Unlock className="h-4 w-4" />
              <span className="text-xs">Total Unlocks</span>
            </div>
            <p className="text-3xl font-bold">{stats.totalUnlocks}</p>
            <p className="text-xs text-muted-foreground">All time</p>
          </div>

          {/* Unique Agencies */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Building2 className="h-4 w-4" />
              <span className="text-xs">Agencies</span>
            </div>
            <p className="text-3xl font-bold">{stats.uniqueAgencies}</p>
            <p className="text-xs text-muted-foreground">Unique agencies</p>
          </div>

          {/* Last 7 Days */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-muted-foreground">
              <TrendingUp className="h-4 w-4" />
              <span className="text-xs">Last 7 Days</span>
            </div>
            <p className="text-3xl font-bold">{stats.last7DaysUnlocks}</p>
            <p className="text-xs text-muted-foreground">Recent activity</p>
          </div>

          {/* Last 30 Days */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span className="text-xs">Last 30 Days</span>
            </div>
            <p className="text-3xl font-bold">{stats.last30DaysUnlocks}</p>
            <p className="text-xs text-muted-foreground">Monthly usage</p>
          </div>
        </div>

        {stats.firstUnlockDate && (
          <div className="mt-6 pt-6 border-t">
            <p className="text-sm text-muted-foreground">
              First unlock on {format(new Date(stats.firstUnlockDate), 'MMMM dd, yyyy')}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
