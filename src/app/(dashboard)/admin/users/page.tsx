import { Suspense } from 'react';
import { Users, BarChart3 } from 'lucide-react';
import { requireDbUser } from '@/lib/auth/user';
import { UserRole } from '@/lib/types/user.type';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UsersTable } from '@/features/admin/users/components/users-table';

export default async function AdminUsersPage() {
    const user = await requireDbUser();

    // Only admins can access this page
    if (user.role !== UserRole.ADMIN) {
        redirect('/dashboard');
    }

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                        <Users className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">User Management</h1>
                        <p className="text-muted-foreground">
                            Manage users, roles, tiers, and access control
                        </p>
                    </div>
                </div>
                
                {/* Quick Link to Dashboard Stats */}
                <Link href="/admin/dashboard">
                    <Button variant="outline" className="gap-2">
                        <BarChart3 className="h-4 w-4" />
                        View User Analytics
                    </Button>
                </Link>
            </div>

            {/* Users Table */}
            <Card>
                <CardHeader>
                    <CardTitle>All Users</CardTitle>
                    <CardDescription>
                        View and manage all users in the system. You can search, filter, edit roles
                        and tiers, suspend, or delete users. For user statistics and growth analytics, visit the Dashboard.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Suspense fallback={<div>Loading...</div>}>
                        <UsersTable />
                    </Suspense>
                </CardContent>
            </Card>
        </div>
    );
}
