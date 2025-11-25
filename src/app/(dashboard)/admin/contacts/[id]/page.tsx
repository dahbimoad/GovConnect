import { Suspense } from 'react';
import { requireDbUser } from '@/lib/auth/user';
import { redirect } from 'next/navigation';
import { UserRole } from '@prisma/client';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { ContactDetailView } from '@/features/admin/contacts/components/contact-detail-view';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface ContactDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

function ContactDetailLoading() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <Skeleton className="h-8 w-[300px]" />
          <Skeleton className="h-5 w-[250px] mt-2" />
        </CardHeader>
      </Card>
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-[200px]" />
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-[200px]" />
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default async function ContactDetailPage({ params }: ContactDetailPageProps) {
  const user = await requireDbUser();

  if (user.role !== UserRole.ADMIN) {
    redirect('/contacts');
  }

  // Await params in Next.js 15
  const { id } = await params;

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <div>
        <Link href="/admin/contacts">
          <Button variant="ghost" size="sm" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Contacts
          </Button>
        </Link>
      </div>

      {/* Detail View */}
      <Suspense fallback={<ContactDetailLoading />}>
        <ContactDetailView contactId={id} />
      </Suspense>
    </div>
  );
}

