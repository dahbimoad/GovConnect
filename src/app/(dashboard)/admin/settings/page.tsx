import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { requireDbUser } from '@/lib/auth/user';
import { UserRole } from '@/lib/types/user.type';
import { Settings as SettingsIcon } from 'lucide-react';
import { AdminSettingsTabs } from '@/features/admin/settings/components/admin-settings-tabs';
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

export default async function AdminSettingsPage() {
  const admin = await requireDbUser();

  // Only admins can access this page
  if (admin.role !== UserRole.ADMIN) {
    redirect('/settings');
  }

  return (
    <div className="space-y-6">
      {/* Tabbed Settings */}
      <Suspense fallback={<SettingsLoadingSkeleton />}>
        <AdminSettingsTabs admin={admin} />
      </Suspense>
    </div>
  );
}
