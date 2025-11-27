'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User, Database, Activity, Settings, History } from 'lucide-react';
import { AccountSection } from '@/features/settings/components/account-section';
import { DataManagementSection } from './data-management-section';
import { SystemMonitoringSection } from './system-monitoring-section';
import { AdvancedSettingsSection } from './advanced-settings-section';
import { ImportHistorySection } from './import-history-section';
import type { UserRole } from '@/lib/types/user.type';

interface AdminSettingsTabsProps {
  admin: {
    firstName: string | null;
    lastName: string | null;
    email: string;
    role: UserRole;
    createdAt: Date;
  };
}

export function AdminSettingsTabs({ admin }: AdminSettingsTabsProps) {
  return (
    <Tabs defaultValue="general" className="space-y-6">
      <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
        <TabsTrigger value="general" className="gap-2">
          <User className="h-4 w-4" />
          <span className="hidden sm:inline">General</span>
        </TabsTrigger>
        <TabsTrigger value="data" className="gap-2">
          <Database className="h-4 w-4" />
          <span className="hidden sm:inline">Data Management</span>
        </TabsTrigger>
        <TabsTrigger value="history" className="gap-2">
          <History className="h-4 w-4" />
          <span className="hidden sm:inline">Import History</span>
        </TabsTrigger>
        <TabsTrigger value="system" className="gap-2">
          <Activity className="h-4 w-4" />
          <span className="hidden sm:inline">System</span>
        </TabsTrigger>
        <TabsTrigger value="advanced" className="gap-2">
          <Settings className="h-4 w-4" />
          <span className="hidden sm:inline">Advanced</span>
        </TabsTrigger>
      </TabsList>

      <TabsContent value="general" className="space-y-6">
        <AccountSection user={admin} />
      </TabsContent>

      <TabsContent value="data" className="space-y-6">
        <DataManagementSection />
      </TabsContent>

      <TabsContent value="history" className="space-y-6">
        <ImportHistorySection />
      </TabsContent>

      <TabsContent value="system" className="space-y-6">
        <SystemMonitoringSection />
      </TabsContent>

      <TabsContent value="advanced" className="space-y-6">
        <AdvancedSettingsSection />
      </TabsContent>
    </Tabs>
  );
}
