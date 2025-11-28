import { Suspense } from 'react';
import { requireDbUser } from '@/lib/auth/user';
import { Building2 } from 'lucide-react';
import { redirect } from 'next/navigation';
import { UserRole } from '@/lib/types/user.type';
import { AdminAgenciesTable } from '@/features/admin/agencies/components/admin-agencies-table';
import { SectionCard } from '@/components/ui/section-card';
import { AddAgencyDialog } from '@/features/admin/agencies/components/add-agency-dialog';

export default async function AdminAgenciesPage() {
    const user = await requireDbUser();

    // Only admins can access this page
    if (user.role !== UserRole.ADMIN) {
        redirect('/agencies');
    }

    return (
        <div className="space-y-6">
            {/* Agencies Table */}
            <SectionCard 
                title="All Agencies" 
                icon={Building2} 
                iconColor="purple"
                description="Browse and search through all agencies. Click on any agency to view full details."
                action={<AddAgencyDialog />}
            >
                <Suspense fallback={<div>Loading...</div>}>
                    <AdminAgenciesTable />
                </Suspense>
            </SectionCard>
        </div>
    );
}
