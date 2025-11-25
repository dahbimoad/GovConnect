import { Suspense } from 'react';
import { requireDbUser } from '@/lib/auth/user';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2 } from 'lucide-react';
import { redirect } from 'next/navigation';
import { UserRole } from '@/lib/types/user.type';
import { AgenciesTable } from '@/features/agencies/components/agencies-table';

export default async function AgenciesPage() {
    const user = await requireDbUser();

    // Redirect admins to their agencies view
    if (user.role === UserRole.ADMIN) {
        redirect('/admin/agencies');
    }

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <Building2 className="h-6 w-6 text-primary" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Agencies</h1>
                    <p className="text-muted-foreground">
                        Browse government agencies across the United States
                    </p>
                </div>
            </div>

            {/* Agencies Table */}
            <Card>
                <CardHeader>
                    <CardTitle>All Agencies</CardTitle>
                    <CardDescription>
                        Search and filter agencies by name, state, type, or county.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Suspense
                        fallback={
                            <div className="flex items-center justify-center py-8">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                            </div>
                        }
                    >
                        <AgenciesTable />
                    </Suspense>
                </CardContent>
            </Card>
        </div>
    );
}
