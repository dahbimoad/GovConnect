import { redirect } from 'next/navigation';
import { requireDbUser } from '@/lib/auth/user';
import { UserRole } from '@/lib/types/user.type';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2 } from 'lucide-react';

export default async function AdminAgenciesPage() {
    const user = await requireDbUser();

    // Check if user is admin
    if (user.role !== UserRole.ADMIN) {
        redirect('/dashboard');
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                    <Building2 className="size-8" />
                    All Agencies (Admin View)
                </h1>
                <p className="text-muted-foreground mt-2">
                    Full access to all 923 government agencies with advanced management tools
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Admin Agency Management</CardTitle>
                    <CardDescription>Coming soon - Advanced agency administration</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="rounded-lg border p-4">
                        <h3 className="font-semibold mb-2">📊 Full Agency Table</h3>
                        <p className="text-sm text-muted-foreground">
                            Browse and search all 923 agencies with advanced filters by state, type, population, and more.
                        </p>
                    </div>
                    <div className="rounded-lg border p-4">
                        <h3 className="font-semibold mb-2">✏️ Edit & Update</h3>
                        <p className="text-sm text-muted-foreground">
                            Update agency information, add new agencies, or remove outdated entries from the directory.
                        </p>
                    </div>
                    <div className="rounded-lg border p-4">
                        <h3 className="font-semibold mb-2">📥 Bulk Import/Export</h3>
                        <p className="text-sm text-muted-foreground">
                            Import new agencies from CSV or export the entire database for analysis and reporting.
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
