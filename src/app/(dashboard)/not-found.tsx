import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LayoutDashboard, Home, Users, Building2 } from 'lucide-react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-0">
        <CardHeader className="text-center space-y-3">
          <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <LayoutDashboard className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">Page Not Found</CardTitle>
          <CardDescription className="text-base">
            This dashboard page doesn&apos;t exist. Let&apos;s get you back to work.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button asChild className="w-full justify-start" size="lg">
            <Link href="/dashboard">
              <Home className="mr-2 h-4 w-4" />
              Dashboard Home
            </Link>
          </Button>
          <Button asChild variant="outline" className="w-full justify-start" size="lg">
            <Link href="/dashboard/contacts">
              <Users className="mr-2 h-4 w-4" />
              View Contacts
            </Link>
          </Button>
          <Button asChild variant="outline" className="w-full justify-start" size="lg">
            <Link href="/dashboard/agencies">
              <Building2 className="mr-2 h-4 w-4" />
              View Agencies
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
