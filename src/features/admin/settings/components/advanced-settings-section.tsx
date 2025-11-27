'use client';

import { SectionCard } from '@/components/ui/section-card';
import { Settings, Construction } from 'lucide-react';

export function AdvancedSettingsSection() {
  return (
    <SectionCard
      title="Advanced Settings"
      icon={Settings}
      iconColor="violet"
      description="Additional administrative configurations and tools"
    >
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
            <Construction className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">Coming Soon</h3>
          <p className="text-sm text-muted-foreground max-w-md">
            Advanced administrative settings and configuration options will be available here.
            This includes system-wide preferences, email templates, notification settings, and
            more.
          </p>
        </div>
    </SectionCard>
  );
}
