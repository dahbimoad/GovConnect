import { Suspense } from 'react';
import { requireDbUser } from '@/lib/auth/user';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users2, Lock } from 'lucide-react';
import { redirect } from 'next/navigation';
import { UserRole } from '@/lib/types/user.type';
import { ContactsTable } from '@/features/contacts/components/contacts-table';

export default async function ContactsPage() {
    const user = await requireDbUser();

    // Redirect admins to their contacts view
    if (user.role === UserRole.ADMIN) {
        redirect('/admin/contacts');
    }

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <Users2 className="h-6 w-6 text-primary" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Contacts</h1>
                    <p className="text-muted-foreground">
                        Unlock contact information for government officials
                    </p>
                </div>
            </div>

            {/* Info Card */}
            <Card className="border-primary/20 bg-primary/5">
                <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                            <Lock className="h-5 w-5 text-primary" />
                        </div>
                        <div className="space-y-1">
                            <h3 className="font-semibold text-foreground">How Contact Unlocking Works</h3>
                            <p className="text-sm text-muted-foreground">
                                Email and phone numbers are obfuscated by default. Click &quot;Unlock&quot; to reveal full contact details. 
                                Each unlock consumes 1 credit from your daily limit. Once unlocked, you have permanent access to that contact.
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
                        Search for contacts and unlock their information to view full details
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
                        <ContactsTable />
                    </Suspense>
                </CardContent>
            </Card>
        </div>
    );
}
