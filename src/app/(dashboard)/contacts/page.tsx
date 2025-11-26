import { Suspense } from 'react';
import { requireDbUser } from '@/lib/auth/user';
import { Card, CardContent } from '@/components/ui/card';
import { Users2, Unlock, Building2, Zap } from 'lucide-react';
import { redirect } from 'next/navigation';
import { UserRole } from '@/lib/types/user.type';
import { UnlockedContactsGrid } from '@/features/contacts/components/unlocked-contacts-grid';
import { getUnlockedContactsStats } from '@/features/contacts/actions/unlocked-contacts';
import { Skeleton } from '@/components/ui/skeleton';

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
      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-background">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Unlocked</p>
              <p className="text-3xl font-bold text-foreground">{stats.totalUnlocked}</p>
            </div>
            <div className="rounded-lg bg-primary/10 p-3">
              <Unlock className="h-6 w-6 text-primary" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-green-500/20 bg-gradient-to-br from-green-500/5 to-background">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Unlocked Today</p>
              <p className="text-3xl font-bold text-foreground">{stats.unlockedToday}</p>
            </div>
            <div className="rounded-lg bg-green-500/10 p-3">
              <Zap className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-blue-500/20 bg-gradient-to-br from-blue-500/5 to-background">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Agencies</p>
              <p className="text-3xl font-bold text-foreground">{stats.uniqueAgencies}</p>
            </div>
            <div className="rounded-lg bg-blue-500/10 p-3">
              <Building2 className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </CardContent>
      </Card>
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
      {/* Page Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2.5">
            <Users2 className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-4xl font-bold tracking-tight">My Contacts</h1>
            <p className="text-muted-foreground mt-1">
              View and manage all contacts you&apos;ve unlocked
            </p>
          </div>
        </div>
      </div>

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
