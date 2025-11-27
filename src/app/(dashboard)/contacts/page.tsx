import { Suspense } from 'react';
import { requireDbUser } from '@/lib/auth/user';
import { Users2, Unlock, Building2, Zap } from 'lucide-react';
import { redirect } from 'next/navigation';
import { UserRole } from '@/lib/types/user.type';
import { UnlockedContactsGrid } from '@/features/contacts/components/unlocked-contacts-grid';
import { getUnlockedContactsStats } from '@/features/contacts/actions/unlocked-contacts';
import { Skeleton } from '@/components/ui/skeleton';
import { MetricCard } from '@/components/ui/section-card';
import { Card, CardContent } from '@/components/ui/card';

function StatsLoading() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <Card key={i}>
          <CardContent className="pt-6">
            <Skeleton className="h-4 w-20 mb-2" />
            <Skeleton className="h-8 w-16" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

async function UnlockedContactsStats() {
  const response = await getUnlockedContactsStats();
  
  if (response.status !== 'SUCCESS' || !response.data) {
    return null;
  }

  const stats = response.data;

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <MetricCard
        title="Total Unlocked"
        value={stats.totalUnlocked}
        description="All time unlocks"
        icon={Unlock}
        iconColor="blue"
      />
      <MetricCard
        title="Unlocked Today"
        value={stats.unlockedToday}
        description="Contacts today"
        icon={Zap}
        iconColor="green"
      />
      <MetricCard
        title="Agencies"
        value={stats.uniqueAgencies}
        description="Unique agencies"
        icon={Building2}
        iconColor="purple"
      />
    </div>
  );
}

export default async function ContactsPage() {
  const user = await requireDbUser();

  // Redirect admins to their contacts view
  if (user.role === UserRole.ADMIN) {
    redirect('/admin/contacts');
  }

  return (
    <div className="space-y-8">
      {/* Stats Cards */}
      <Suspense fallback={<StatsLoading />}>
        <UnlockedContactsStats />
      </Suspense>

      {/* Contacts Grid */}
      <div className="space-y-4">
        <Suspense
          fallback={
            <div className="flex items-center justify-center py-16">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
            </div>
          }
        >
          <UnlockedContactsGrid />
        </Suspense>
      </div>
    </div>
  );
}
