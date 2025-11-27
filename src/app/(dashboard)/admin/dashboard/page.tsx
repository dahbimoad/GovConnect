import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { requireDbUser } from '@/lib/auth/user';
import { UserRole } from '@/lib/types/user.type';
import { AdminDashboardClient } from '@/features/admin/dashboard/components/admin-dashboard-client';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';

function DashboardLoading() {
    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="space-y-2">
                <Skeleton className="h-10 w-80" />
                <Skeleton className="h-5 w-96" />
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                    <Card key={i}>
                        <CardContent className="pt-6">
                            <Skeleton className="h-4 w-24 mb-2" />
                            <Skeleton className="h-8 w-16 mb-1" />
                            <Skeleton className="h-3 w-32" />
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Charts */}
            <div className="grid gap-6 md:grid-cols-2">
                <Skeleton className="h-[400px] rounded-lg" />
                <Skeleton className="h-[400px] rounded-lg" />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Skeleton className="h-[400px] rounded-lg" />
                <Skeleton className="h-[400px] rounded-lg" />
            </div>
        </div>
    );
}

export default async function AdminDashboardPage() {
    const user = await requireDbUser();

    // Check if user is admin
    if (user.role !== UserRole.ADMIN) {
        redirect('/dashboard');
    }

    return (
        <Suspense fallback={<DashboardLoading />}>
            <AdminDashboardClient />
        </Suspense>
    );
}
