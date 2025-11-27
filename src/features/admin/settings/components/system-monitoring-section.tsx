'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import {
  Activity,
  Users,
  Building2,
  Mail,
  Unlock,
  UserCheck,
  UserX,
  TrendingUp,
  Database,
  Server,
  Zap,
  Clock,
} from 'lucide-react';
import { useSystemStats } from '../hooks/use-admin-settings';
import { formatDistanceToNow } from 'date-fns';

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
      {/* System Monitoring - Coming Soon */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                System Monitoring
              </CardTitle>
              <CardDescription>Real-time health and performance tracking</CardDescription>
            </div>
            <Badge variant="secondary" className="bg-amber-500/10 text-amber-600 dark:text-amber-400">
              Coming Soon
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 opacity-50">
            <div className="rounded-lg border border-dashed p-4">
              <div className="flex items-center gap-2 mb-2">
                <Database className="h-4 w-4" />
                <span className="text-sm font-medium">Uptime Monitoring</span>
              </div>
              <p className="text-xs text-muted-foreground">Track system availability</p>
            </div>
            <div className="rounded-lg border border-dashed p-4">
              <div className="flex items-center gap-2 mb-2">
                <Server className="h-4 w-4" />
                <span className="text-sm font-medium">API Health Checks</span>
              </div>
              <p className="text-xs text-muted-foreground">Service status monitoring</p>
            </div>
            <div className="rounded-lg border border-dashed p-4">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="h-4 w-4" />
                <span className="text-sm font-medium">Performance Logs</span>
              </div>
              <p className="text-xs text-muted-foreground">Response time tracking</p>
            </div>
            <div className="rounded-lg border border-dashed p-4">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="h-4 w-4" />
                <span className="text-sm font-medium">Backup Status</span>
              </div>
              <p className="text-xs text-muted-foreground">Automated backup logs</p>
            </div>
          </div>
          <div className="mt-6 rounded-lg bg-muted/50 p-4">
            <p className="text-sm text-muted-foreground">
              💡 <strong>Note:</strong> Advanced monitoring features like uptime tracking, performance analytics, and automated backups will be available in a future update.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats Reference - Link to Dashboard */}
      <Card className="border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Platform Statistics
          </CardTitle>
          <CardDescription>For detailed metrics and analytics, visit the Admin Dashboard</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-4 rounded-lg bg-primary/5 border border-primary/20">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-primary/10 p-3">
                <Database className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold">View Complete Analytics</p>
                <p className="text-sm text-muted-foreground">
                  User growth, unlock trends, top agencies, and more
                </p>
              </div>
            </div>
            <a
              href="/admin/dashboard"
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm font-medium shadow-sm"
            >
              Go to Dashboard →
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
