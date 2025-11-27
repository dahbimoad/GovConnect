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
