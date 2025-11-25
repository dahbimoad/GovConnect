import { Suspense } from 'react';
import { requireDbUser } from '@/lib/auth/user';
import { Building2 } from 'lucide-react';
import { redirect } from 'next/navigation';
import { UserRole } from '@/lib/types/user.type';
import { AgenciesGrid } from '@/features/agencies/components/agencies-grid';

export default async function AgenciesPage() {
    const user = await requireDbUser();

    // Redirect admins to their agencies view
    if (user.role === UserRole.ADMIN) {
        redirect('/admin/agencies');
    }

    return (
        <div className="space-y-8">
            {/* Page Header */}
            <div className="space-y-2">
                <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-primary/10 p-2.5">
                        <Building2 className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-4xl font-bold tracking-tight">Discover Agencies</h1>
                        <p className="text-muted-foreground mt-1">
                            Browse and connect with government agencies across the United States
                        </p>
                    </div>
                </div>
            </div>

            {/* Agencies Grid */}
            <Suspense
                fallback={
                    <div className="flex items-center justify-center py-16">
                        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
                    </div>
                }
            >
                <AgenciesGrid />
            </Suspense>
        </div>
    );
}
