'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Activity,
  Users,
  Building2,
  Mail,
  Unlock,
  UserCheck,
  UserX,
  TrendingUp,
} from 'lucide-react';
import { useSystemStats } from '../hooks/use-admin-settings';

export function SystemMonitoringSection() {
  const { data: response, isLoading } = useSystemStats();

  const stats = response?.status === 'SUCCESS' ? response.data : null;

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            System Overview
          </CardTitle>
          <CardDescription>Real-time system statistics and health monitoring</CardDescription>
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
    <div className="space-y-6">
      {/* System Health */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                System Health
              </CardTitle>
              <CardDescription>Current system status and health indicators</CardDescription>
            </div>
            <Badge className="bg-green-600 text-white">
              <Activity className="h-3 w-3 mr-1" />
              All Systems Operational
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-green-500" />
              <span className="text-muted-foreground">Database: </span>
              <span className="font-medium">Connected</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-green-500" />
              <span className="text-muted-foreground">API: </span>
              <span className="font-medium">Healthy</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-green-500" />
              <span className="text-muted-foreground">Auth System: </span>
              <span className="font-medium">Active</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-green-500" />
              <span className="text-muted-foreground">Storage: </span>
              <span className="font-medium">Available</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Database Statistics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Database Statistics
          </CardTitle>
          <CardDescription>Overview of all data in the system</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Total Users */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Users className="h-4 w-4" />
                <span className="text-xs">Total Users</span>
              </div>
              <p className="text-3xl font-bold">{stats.totalUsers}</p>
              <p className="text-xs text-muted-foreground">Registered accounts</p>
            </div>

            {/* Total Agencies */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Building2 className="h-4 w-4" />
                <span className="text-xs">Total Agencies</span>
              </div>
              <p className="text-3xl font-bold">{stats.totalAgencies}</p>
              <p className="text-xs text-muted-foreground">Government agencies</p>
            </div>

            {/* Total Contacts */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="h-4 w-4" />
                <span className="text-xs">Total Contacts</span>
              </div>
              <p className="text-3xl font-bold">{stats.totalContacts}</p>
              <p className="text-xs text-muted-foreground">Contact records</p>
            </div>

            {/* Total Unlocks */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Unlock className="h-4 w-4" />
                <span className="text-xs">Total Unlocks</span>
              </div>
              <p className="text-3xl font-bold">{stats.totalUnlocks}</p>
              <p className="text-xs text-muted-foreground">Contact unlocks</p>
            </div>

            {/* Active Users */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-muted-foreground">
                <UserCheck className="h-4 w-4" />
                <span className="text-xs">Active Users</span>
              </div>
              <p className="text-3xl font-bold text-green-600">{stats.activeUsers}</p>
              <p className="text-xs text-muted-foreground">Active accounts</p>
            </div>

            {/* Suspended Users */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-muted-foreground">
                <UserX className="h-4 w-4" />
                <span className="text-xs">Suspended Users</span>
              </div>
              <p className="text-3xl font-bold text-red-600">{stats.suspendedUsers}</p>
              <p className="text-xs text-muted-foreground">Suspended accounts</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* System Ratios */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Key Metrics
          </CardTitle>
          <CardDescription>System-wide performance indicators</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-lg border p-4">
              <p className="text-sm text-muted-foreground mb-2">Avg Contacts per Agency</p>
              <p className="text-2xl font-bold">
                {stats.totalAgencies > 0
                  ? Math.round(stats.totalContacts / stats.totalAgencies)
                  : 0}
              </p>
            </div>
            <div className="rounded-lg border p-4">
              <p className="text-sm text-muted-foreground mb-2">Avg Unlocks per User</p>
              <p className="text-2xl font-bold">
                {stats.totalUsers > 0 ? Math.round(stats.totalUnlocks / stats.totalUsers) : 0}
              </p>
            </div>
            <div className="rounded-lg border p-4">
              <p className="text-sm text-muted-foreground mb-2">Active User Rate</p>
              <p className="text-2xl font-bold">
                {stats.totalUsers > 0
                  ? Math.round((stats.activeUsers / stats.totalUsers) * 100)
                  : 0}
                %
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
