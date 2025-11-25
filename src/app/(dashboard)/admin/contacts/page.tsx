import { Suspense } from 'react';
import { requireDbUser } from '@/lib/auth/user';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users2 } from 'lucide-react';
import { redirect } from 'next/navigation';
import { UserRole } from '@/lib/types/user.type';
import { AdminContactsTable } from '@/features/admin/contacts/components/admin-contacts-table';

export default async function AdminContactsPage() {
    const user = await requireDbUser();

    // Only admins can access this page
    if (user.role !== UserRole.ADMIN) {
        redirect('/contacts');
    }

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                        <Users2 className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Contact Management</h1>
                        <p className="text-muted-foreground">
                            Manage all government contacts with full access to contact information
                        </p>
                    </div>
                </div>
            </div>

            {/* Contacts Table */}
            <Card>
                <CardHeader>
                    <CardTitle>All Contacts</CardTitle>
                    <CardDescription>
                        Browse and search through all contacts. Click on any contact to view full details.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Suspense fallback={<div>Loading...</div>}>
                        <AdminContactsTable />
                    </Suspense>
                </CardContent>
            </Card>
        </div>
    );
}
