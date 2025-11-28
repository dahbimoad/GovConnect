import { Suspense } from 'react';
import { Users, BarChart3 } from 'lucide-react';
import { requireDbUser } from '@/lib/auth/user';
import { UserRole } from '@/lib/types/user.type';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { UsersTable } from '@/features/admin/users/components/users-table';
import { SectionCard } from '@/components/ui/section-card';

export default async function AdminUsersPage() {
    const user = await requireDbUser();

    // Only admins can access this page
    if (user.role !== UserRole.ADMIN) {
        redirect('/dashboard');
    }

    return (
        <div className="space-y-6">
            {/* Users Table */}
            <SectionCard 
                title="All Users" 
                icon={Users} 
                iconColor="blue"
                description="View and manage all users in the system. You can search, filter, edit roles and tiers, suspend, or delete users. For user statistics and growth analytics, visit the Dashboard."
                action={
                    <Link href="/admin/dashboard">
                        <Button variant="outline" className="gap-2">
                            <BarChart3 className="h-4 w-4" />
                            View User Analytics
                        </Button>
                    </Link>
                }
            >
                <Suspense fallback={<div>Loading...</div>}>
                    <UsersTable />
                </Suspense>
            </SectionCard>
        </div>
    );
}
