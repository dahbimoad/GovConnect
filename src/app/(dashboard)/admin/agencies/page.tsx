import { Suspense } from 'react';
import { requireDbUser } from '@/lib/auth/user';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2 } from 'lucide-react';
import { redirect } from 'next/navigation';
import { UserRole } from '@/lib/types/user.type';
import { AdminAgenciesTable } from '@/features/admin/agencies/components/admin-agencies-table';

export default async function AdminAgenciesPage() {
    const user = await requireDbUser();

    // Only admins can access this page
    if (user.role !== UserRole.ADMIN) {
        redirect('/agencies');
    }

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                        <Building2 className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Agency Management</h1>
                        <p className="text-muted-foreground">
                            Manage all government agencies in the system
                        </p>
                    </div>
                </div>
            </div>

            {/* Agencies Table */}
            <Card>
                <CardHeader>
                    <CardTitle>All Agencies</CardTitle>
                    <CardDescription>
                        Browse and search through all agencies. Click on any agency to view full details.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Suspense fallback={<div>Loading...</div>}>
                        <AdminAgenciesTable />
                    </Suspense>
                </CardContent>
            </Card>
        </div>
    );
}
