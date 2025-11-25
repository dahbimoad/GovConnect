import { redirect } from 'next/navigation';
import { requireDbUser } from '@/lib/auth/user';
import { UserRole } from '@/lib/types/user.type';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users } from 'lucide-react';

export default async function AdminContactsPage() {
    const user = await requireDbUser();

    // Check if user is admin
    if (user.role !== UserRole.ADMIN) {
        redirect('/dashboard');
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                    <Users className="size-8" />
                    All Contacts (Admin View)
                </h1>
                <p className="text-muted-foreground mt-2">
                    Unrestricted access to all 5,000+ government contacts without unlock limits
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Admin Contact Management</CardTitle>
                    <CardDescription>Coming soon - Advanced contact administration</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="rounded-lg border p-4">
                        <h3 className="font-semibold mb-2">🔓 Unlimited Access</h3>
                        <p className="text-sm text-muted-foreground">
                            View all contact details without daily unlock limits. Full email and phone visibility for all entries.
                        </p>
                    </div>
                    <div className="rounded-lg border p-4">
                        <h3 className="font-semibold mb-2">✏️ Contact Management</h3>
                        <p className="text-sm text-muted-foreground">
                            Add, edit, or remove contact information. Update departments, titles, and verify contact accuracy.
                        </p>
                    </div>
                    <div className="rounded-lg border p-4">
                        <h3 className="font-semibold mb-2">📊 Usage Analytics</h3>
                        <p className="text-sm text-muted-foreground">
                            See which contacts are most frequently unlocked by users and track data accuracy reports.
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
