import { requireDbUser } from '@/lib/auth/user';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Building2, Users, Zap } from 'lucide-react';
import { redirect } from 'next/navigation';
import { UserRole } from '@/lib/types/user.type';

export default async function DashboardPage() {
    const user = await requireDbUser();

    // Redirect admins to their dashboard
    if (user.role === UserRole.ADMIN) {
        redirect('/admin/dashboard');
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Welcome back, {user.firstName || 'User'}!</h1>
                <p className="text-muted-foreground mt-2">
                    Your government contact directory dashboard
                </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Your Tier</CardTitle>
                        <Zap className="size-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <Badge variant="outline" className="text-lg">
                            {user.tier}
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-2">
                            {user.tier === 'FREE' && '50 unlocks per day'}
                            {user.tier === 'PRO' && '500 unlocks per day'}
                            {user.tier === 'ENTERPRISE' && 'Unlimited unlocks'}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Agencies</CardTitle>
                        <Building2 className="size-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">923</div>
                        <p className="text-xs text-muted-foreground">Government agencies available</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Contacts</CardTitle>
                        <Users className="size-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">5,000+</div>
                        <p className="text-xs text-muted-foreground">Government contacts in directory</p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Quick Start</CardTitle>
                    <CardDescription>Browse agencies and unlock contacts to get started</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="rounded-lg border p-4">
                        <h3 className="font-semibold mb-2">📋 Coming Soon: Agency Directory</h3>
                        <p className="text-sm text-muted-foreground">
                            Browse 923 U.S. government agencies across cities and counties. Search by name, state, or type.
                        </p>
                    </div>
                    <div className="rounded-lg border p-4">
                        <h3 className="font-semibold mb-2">👥 Coming Soon: Contact Unlock System</h3>
                        <p className="text-sm text-muted-foreground">
                            Unlock government contacts with your daily limit. View emails and phone numbers instantly.
                        </p>
                    </div>
                    <div className="rounded-lg border p-4">
                        <h3 className="font-semibold mb-2">📊 Coming Soon: Usage Tracking</h3>
                        <p className="text-sm text-muted-foreground">
                            Track your daily unlock usage and upgrade to higher tiers for more access.
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
