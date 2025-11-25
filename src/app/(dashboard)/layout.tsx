import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import AppSidebar from '@/components/app-sidebar';
import DashboardHeader from '@/components/dashboard-header';
import { getOrCreateDbUser } from '@/lib/auth/user';
import { redirect } from 'next/navigation';
import { UserRole } from '@/lib/types/user.type';

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    // Ensure user exists in database
    const dbUser = await getOrCreateDbUser();
    
    // If no user, redirect to sign-in (shouldn't happen due to middleware)
    if (!dbUser) {
        redirect('/sign-in');
    }

    return (
        <SidebarProvider defaultOpen={true}>
            <AppSidebar />
            <SidebarInset>
                <header className="sticky top-0 z-10 border-b bg-card px-4 py-3 shadow-sm">
                    <DashboardHeader />
                </header>
                <main className="flex-1 p-4 md:p-6">{children}</main>
            </SidebarInset>
        </SidebarProvider>
    );
}
