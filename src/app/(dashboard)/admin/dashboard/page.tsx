import { redirect } from 'next/navigation';
import { requireDbUser } from '@/lib/auth/user';
import { UserRole } from '@/lib/types/user.type';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield, Database, Activity } from 'lucide-react';

export default async function AdminDashboardPage() {
    const user = await requireDbUser();

    // Check if user is admin
    if (user.role !== UserRole.ADMIN) {
        redirect('/dashboard');
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                    <Shield className="size-8 text-orange-600" />
                    Admin Dashboard
                </h1>
                <p className="text-muted-foreground mt-2">
                    System overview and administrative controls
                </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                        <Database className="size-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">Coming Soon</div>
                        <p className="text-xs text-muted-foreground">
                            User management system
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">System Status</CardTitle>
                        <Activity className="size-4 text-green-600" />
                    </CardHeader>
                    <CardContent>
                        <Badge variant="default" className="bg-green-600">Operational</Badge>
                        <p className="text-xs text-muted-foreground mt-2">
                            All systems running
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Your Role</CardTitle>
                        <Shield className="size-4 text-orange-600" />
                    </CardHeader>
                    <CardContent>
                        <Badge variant="default" className="bg-orange-600 text-lg">
                            {user.role}
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-2">
                            Full system access
                        </p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Admin Features (Coming Soon)</CardTitle>
                    <CardDescription>Administrative functionality to be implemented</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="rounded-lg border p-4">
                        <h3 className="font-semibold mb-2 flex items-center gap-2">
                            <Database className="size-4" />
                            Advanced Analytics
                        </h3>
                        <p className="text-sm text-muted-foreground">
                            View system-wide statistics, user activity, and usage patterns across all tiers.
                        </p>
                    </div>
                    <div className="rounded-lg border p-4">
                        <h3 className="font-semibold mb-2 flex items-center gap-2">
                            <Shield className="size-4" />
                            Full Data Access
                        </h3>
                        <p className="text-sm text-muted-foreground">
                            Browse all 923 agencies and 5,000+ contacts without unlock limits. Export data and manage listings.
                        </p>
                    </div>
                    <div className="rounded-lg border p-4">
                        <h3 className="font-semibold mb-2 flex items-center gap-2">
                            <Activity className="size-4" />
                            System Monitoring
                        </h3>
                        <p className="text-sm text-muted-foreground">
                            Monitor API usage, track unlock patterns, and manage tier assignments for users.
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
