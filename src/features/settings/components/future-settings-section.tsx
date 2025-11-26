'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Bell, Moon, Download, Lock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export function FutureSettingsSection() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Additional Settings</CardTitle>
        <CardDescription>More customization options coming soon</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Notifications */}
        <div className="flex items-start gap-3 p-4 rounded-lg border bg-muted/30">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <Bell className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-sm">Email Notifications</h4>
              <Badge variant="secondary" className="text-xs">Coming Soon</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Get notified about daily limit resets, system updates, and new features
            </p>
          </div>
        </div>

        {/* Display Preferences */}
        <div className="flex items-start gap-3 p-4 rounded-lg border bg-muted/30">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <Moon className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-sm">Display Preferences</h4>
              <Badge variant="secondary" className="text-xs">Coming Soon</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Customize table density, default sort orders, and language preferences
            </p>
          </div>
        </div>

        {/* Export Preferences */}
        <div className="flex items-start gap-3 p-4 rounded-lg border bg-muted/30">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <Download className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-sm">Export Settings</h4>
              <Badge variant="secondary" className="text-xs">Coming Soon</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Choose default export formats and configure automated data backups
            </p>
          </div>
        </div>

        {/* Privacy & Security */}
        <div className="flex items-start gap-3 p-4 rounded-lg border bg-muted/30">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <Lock className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-sm">Privacy Settings</h4>
              <Badge variant="secondary" className="text-xs">Coming Soon</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Control data retention, activity logs, and privacy preferences
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
