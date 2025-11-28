import { Suspense } from 'react';
import { requireDbUser } from '@/lib/auth/user';
import { Users2 } from 'lucide-react';
import { redirect } from 'next/navigation';
import { UserRole } from '@/lib/types/user.type';
import { AdminContactsTable } from '@/features/admin/contacts/components/admin-contacts-table';
import { SectionCard } from '@/components/ui/section-card';
import { AddContactDialog } from '@/features/admin/contacts/components/add-contact-dialog';

export default async function AdminContactsPage() {
    const user = await requireDbUser();

    // Only admins can access this page
    if (user.role !== UserRole.ADMIN) {
        redirect('/contacts');
    }

    return (
        <div className="space-y-6">
            {/* Contacts Table */}
            <SectionCard 
                title="All Contacts" 
                icon={Users2} 
                iconColor="indigo"
                description="Browse and search through all contacts. Click on any contact to view full details."
                action={<AddContactDialog />}
            >
                <Suspense fallback={<div>Loading...</div>}>
                    <AdminContactsTable />
                </Suspense>
            </SectionCard>
        </div>
    );
}
