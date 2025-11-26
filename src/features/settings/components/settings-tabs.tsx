'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User, CreditCard, BarChart3, Settings } from 'lucide-react';
import { AccountSection } from './account-section';
import { SubscriptionSection } from '@/components/subscription-section';
import { StatsSection } from './stats-section';
import { UsageHistorySection } from './usage-history-section';
import { FutureSettingsSection } from './future-settings-section';
import type { UserTier } from '@/lib/types/user.type';

interface SettingsTabsProps {
  user: {
    firstName: string | null;
    lastName: string | null;
    email: string;
    tier: UserTier;
    createdAt: Date;
  };
  usage: {
    unlockCount: number;
    limit: number;
    remaining: number;
    date: Date;
  };
}

export function SettingsTabs({ user, usage }: SettingsTabsProps) {
  return (
    <Tabs defaultValue="general" className="space-y-6">
      <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
        <TabsTrigger value="general" className="gap-2">
          <User className="h-4 w-4" />
          <span className="hidden sm:inline">General</span>
        </TabsTrigger>
        <TabsTrigger value="billing" className="gap-2">
          <CreditCard className="h-4 w-4" />
          <span className="hidden sm:inline">Plan & Billing</span>
        </TabsTrigger>
        <TabsTrigger value="usage" className="gap-2">
          <BarChart3 className="h-4 w-4" />
          <span className="hidden sm:inline">Usage</span>
        </TabsTrigger>
        <TabsTrigger value="advanced" className="gap-2">
          <Settings className="h-4 w-4" />
          <span className="hidden sm:inline">Advanced</span>
        </TabsTrigger>
      </TabsList>

      <TabsContent value="general" className="space-y-6">
        <AccountSection user={user} />
      </TabsContent>

      <TabsContent value="billing" className="space-y-6">
        <SubscriptionSection
          currentTier={user.tier}
          unlockCount={usage.unlockCount}
          limit={usage.limit}
        />
      </TabsContent>

      <TabsContent value="usage" className="space-y-6">
        <StatsSection />
        <UsageHistorySection />
      </TabsContent>

      <TabsContent value="advanced" className="space-y-6">
        <FutureSettingsSection />
      </TabsContent>
    </Tabs>
  );
}
