import { Suspense } from 'react';
import { requireDbUser } from '@/lib/auth/user';
import { redirect } from 'next/navigation';
import { UserRole } from '@prisma/client';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { AgencyDetailView } from '@/features/admin/agencies/components/agency-detail-view';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface AgencyDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

function AgencyDetailLoading() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <Skeleton className="h-8 w-[400px]" />
          <Skeleton className="h-5 w-[300px] mt-2" />
        </CardHeader>
      </Card>
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-[200px]" />
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-[200px]" />
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default async function AgencyDetailPage({ params }: AgencyDetailPageProps) {
  const user = await requireDbUser();

  if (user.role !== UserRole.ADMIN) {
    redirect('/agencies');
  }

  // Await params in Next.js 15
  const { id } = await params;

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <div>
        <Link href="/admin/agencies">
          <Button variant="ghost" size="sm" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Agencies
          </Button>
        </Link>
      </div>

      {/* Detail View */}
      <Suspense fallback={<AgencyDetailLoading />}>
        <AgencyDetailView agencyId={id} />
      </Suspense>
    </div>
  );
}

