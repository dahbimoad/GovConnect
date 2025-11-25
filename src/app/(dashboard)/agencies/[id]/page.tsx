import { Suspense } from 'react';
import { requireDbUser } from '@/lib/auth/user';
import { redirect } from 'next/navigation';
import { UserRole } from '@/lib/types/user.type';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { AgencyDetailModern } from '@/features/agencies/components/agency-detail-modern';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface AgencyDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

function AgencyDetailLoading() {
  return (
    <div className="space-y-8">
      <div className="rounded-xl border p-8 space-y-6">
        <div className="space-y-3">
          <Skeleton className="h-10 w-[400px]" />
          <Skeleton className="h-5 w-[300px]" />
        </div>
        <div className="grid grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      </div>
      <div className="space-y-4">
        <Skeleton className="h-8 w-[200px]" />
        <div className="grid grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}

export default async function AgencyDetailPage({ params }: AgencyDetailPageProps) {
  const user = await requireDbUser();

  // Redirect admins to their view
  if (user.role === UserRole.ADMIN) {
    const { id } = await params;
    redirect(`/admin/agencies/${id}`);
  }

  // Await params in Next.js 15
  const { id } = await params;

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <div>
        <Link href="/agencies">
          <Button variant="ghost" size="sm" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Agencies
          </Button>
        </Link>
      </div>

      {/* Detail View */}
      <Suspense fallback={<AgencyDetailLoading />}>
        <AgencyDetailModern agencyId={id} />
      </Suspense>
    </div>
  );
}

