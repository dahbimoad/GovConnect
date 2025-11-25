import { requireDbUser } from '@/lib/auth/user';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, Lock } from 'lucide-react';
import { redirect } from 'next/navigation';
import { UserRole } from '@/lib/types/user.type';

export default async function ContactsPage() {
    const user = await requireDbUser();

    // Redirect admins to their contacts view
    if (user.role === UserRole.ADMIN) {
        redirect('/admin/contacts');
    }

    return (
        <div className="space-y-6">
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                        <Users className="size-8" />
                        Government Contacts
                    </h1>
                    <p className="text-muted-foreground mt-2">
                        Unlock contact information for 5,000+ government officials
                    </p>
                </div>
                <Badge variant="outline" className="text-lg">
                    {user.tier}
                </Badge>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Contact Directory (Coming Soon)</CardTitle>
                    <CardDescription>Unlock and view government contact information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="rounded-lg border p-4">
                        <h3 className="font-semibold mb-2 flex items-center gap-2">
                            <Lock className="size-4" />
                            Privacy-First Approach
                        </h3>
                        <p className="text-sm text-muted-foreground">
                            Contact data is blurred by default. Use your daily unlock limit to reveal full email addresses and phone numbers.
                        </p>
                    </div>
                    <div className="rounded-lg border p-4">
                        <h3 className="font-semibold mb-2">🎯 Your Daily Limit</h3>
                        <p className="text-sm text-muted-foreground">
                            {user.tier === 'FREE' && 'FREE Tier: 50 unlocks per day'}
                            {user.tier === 'PRO' && 'PRO Tier: 500 unlocks per day'}
                            {user.tier === 'ENTERPRISE' && 'ENTERPRISE Tier: Unlimited unlocks'}
                        </p>
                    </div>
                    <div className="rounded-lg border p-4">
                        <h3 className="font-semibold mb-2">📞 Direct Contact</h3>
                        <p className="text-sm text-muted-foreground">
                            Once unlocked, click to email or call contacts directly. Track your unlock history and manage favorites.
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
