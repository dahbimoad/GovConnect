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

            {/* Info Card */}
            <Card className="border-blue-500/20 bg-blue-500/5">
                <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-500/10">
                            <Users2 className="h-5 w-5 text-blue-500" />
                        </div>
                        <div className="space-y-1">
                            <h3 className="font-semibold text-foreground">Admin Access</h3>
                            <p className="text-sm text-muted-foreground">
                                As an admin, you have full access to all contact information without unlock limits. 
                                Email and phone numbers are always visible for data management purposes.
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Contacts Table */}
            <Card>
                <CardHeader>
                    <CardTitle>All Contacts</CardTitle>
                    <CardDescription>
                        View and manage contacts with full email and phone access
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
                        <AdminContactsTable />
                    </Suspense>
                </CardContent>
            </Card>
        </div>
    );
}
