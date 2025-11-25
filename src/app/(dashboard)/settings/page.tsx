import { requireDbUser } from '@/lib/auth/user';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Settings as SettingsIcon } from 'lucide-react';

export default async function SettingsPage() {
    const user = await requireDbUser();

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                    <SettingsIcon className="size-8" />
                    Settings
                </h1>
                <p className="text-muted-foreground mt-2">
                    Manage your account settings and preferences
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Account Information</CardTitle>
                    <CardDescription>Your current account details</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                    <div className="flex justify-between items-center py-2">
                        <span className="text-sm text-muted-foreground">Name:</span>
                        <span className="text-sm font-medium">
                            {user.firstName} {user.lastName}
                        </span>
                    </div>
                    <div className="flex justify-between items-center py-2">
                        <span className="text-sm text-muted-foreground">Email:</span>
                        <span className="text-sm font-medium">{user.email}</span>
                    </div>
                    <div className="flex justify-between items-center py-2">
                        <span className="text-sm text-muted-foreground">Role:</span>
                        <Badge variant={user.role === 'ADMIN' ? 'default' : 'outline'}>
                            {user.role}
                        </Badge>
                    </div>
                    <div className="flex justify-between items-center py-2">
                        <span className="text-sm text-muted-foreground">Current Tier:</span>
                        <Badge variant="outline">{user.tier}</Badge>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Settings (Coming Soon)</CardTitle>
                    <CardDescription>Customize your GovConnect experience</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="rounded-lg border p-4">
                        <h3 className="font-semibold mb-2">🔔 Notifications</h3>
                        <p className="text-sm text-muted-foreground">
                            Manage email notifications for unlock limit resets and system updates.
                        </p>
                    </div>
                    <div className="rounded-lg border p-4">
                        <h3 className="font-semibold mb-2">⚡ Upgrade Tier</h3>
                        <p className="text-sm text-muted-foreground">
                            Upgrade to PRO or ENTERPRISE for higher daily unlock limits and advanced features.
                        </p>
                    </div>
                    <div className="rounded-lg border p-4">
                        <h3 className="font-semibold mb-2">🎨 Preferences</h3>
                        <p className="text-sm text-muted-foreground">
                            Customize display settings, default filters, and export formats.
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
