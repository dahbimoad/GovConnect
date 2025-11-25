import { requireDbUser } from '@/lib/auth/user';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2 } from 'lucide-react';
import { redirect } from 'next/navigation';
import { UserRole } from '@/lib/types/user.type';

export default async function AgenciesPage() {
    const user = await requireDbUser();

    // Redirect admins to their agencies view
    if (user.role === UserRole.ADMIN) {
        redirect('/admin/agencies');
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                    <Building2 className="size-8" />
                    Government Agencies
                </h1>
                <p className="text-muted-foreground mt-2">
                    Browse 923 U.S. government agencies across cities and counties
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Agency Directory (Coming Soon)</CardTitle>
                    <CardDescription>Search and explore government agencies</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="rounded-lg border p-4">
                        <h3 className="font-semibold mb-2">🔍 Search & Filter</h3>
                        <p className="text-sm text-muted-foreground">
                            Search agencies by name, filter by state, type (City/County), and browse by population size.
                        </p>
                    </div>
                    <div className="rounded-lg border p-4">
                        <h3 className="font-semibold mb-2">📋 Agency Details</h3>
                        <p className="text-sm text-muted-foreground">
                            View comprehensive information including website, phone, addresses, and associated contacts.
                        </p>
                    </div>
                    <div className="rounded-lg border p-4">
                        <h3 className="font-semibold mb-2">📊 Quick Stats</h3>
                        <p className="text-sm text-muted-foreground">
                            923 total agencies | Cities & Counties | Across all 50 U.S. states
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
