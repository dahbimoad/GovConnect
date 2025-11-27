'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { formatDistanceToNow } from 'date-fns';
import { UserPlus, Unlock, Clock } from 'lucide-react';

interface RecentActivityTimelineProps {
  recentUsers: {
    id: string;
    name: string;
    email: string;
    tier: string;
    createdAt: Date;
  }[];
  recentUnlocks: {
    id: string;
    userName: string;
    contactName: string;
    agencyName: string;
    unlockedAt: Date;
  }[];
}

export function RecentActivityTimeline({ recentUsers, recentUnlocks }: RecentActivityTimelineProps) {
  // Combine and sort activities
  const activities = [
    ...recentUsers.map(user => ({
      id: user.id,
      type: 'user' as const,
      title: 'New User Registration',
      description: user.name,
      subtitle: user.email,
      badge: user.tier,
      timestamp: user.createdAt,
    })),
    ...recentUnlocks.slice(0, 5).map(unlock => ({
      id: unlock.id,
      type: 'unlock' as const,
      title: 'Contact Unlocked',
      description: unlock.userName,
      subtitle: `${unlock.contactName} at ${unlock.agencyName}`,
      badge: null,
      timestamp: unlock.unlockedAt,
    })),
  ]
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
    .slice(0, 8);

  const getInitials = (name: string) => {
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'FREE':
        return 'bg-blue-500/10 text-blue-600 dark:text-blue-400';
      case 'PRO':
        return 'bg-purple-500/10 text-purple-600 dark:text-purple-400';
      case 'ENTERPRISE':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-primary" />
          <div>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest platform activity across all users</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {activities.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              No recent activity
            </div>
          ) : (
            activities.map((activity, index) => (
              <div key={activity.id} className="flex gap-4">
                {/* Timeline */}
                <div className="relative flex flex-col items-center">
                  <div
                    className={`z-10 flex h-10 w-10 items-center justify-center rounded-full ${
                      activity.type === 'user' 
                        ? 'bg-green-500/10' 
                        : 'bg-primary/10'
                    }`}
                  >
                    {activity.type === 'user' ? (
                      <UserPlus className="h-5 w-5 text-green-600 dark:text-green-400" />
                    ) : (
                      <Unlock className="h-5 w-5 text-primary" />
                    )}
                  </div>
                  {index !== activities.length - 1 && (
                    <div className="absolute top-10 h-full w-px bg-border" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 space-y-1 pb-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs">
                          {getInitials(activity.description)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">{activity.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDistanceToNow(activity.timestamp, { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                    {activity.badge && (
                      <Badge variant="secondary" className={getTierColor(activity.badge)}>
                        {activity.badge}
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm font-medium text-foreground">{activity.description}</p>
                  <p className="text-xs text-muted-foreground truncate">{activity.subtitle}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

