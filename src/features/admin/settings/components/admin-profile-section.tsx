'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { UserButton } from '@clerk/nextjs';
import { Shield, Mail, Calendar, Key, Lock } from 'lucide-react';
import { format } from 'date-fns';
import type { UserRole } from '@/lib/types/user.type';

interface AdminProfileSectionProps {
  admin: {
    firstName: string | null;
    lastName: string | null;
    email: string;
    role: UserRole;
    createdAt: Date;
  };
}

export function AdminProfileSection({ admin }: AdminProfileSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-orange-600" />
          Admin Profile
        </CardTitle>
        <CardDescription>Your administrator account information</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Admin Info */}
        <div className="flex items-center gap-6">
          <div className="h-20 w-20">
            <UserButton
              data-clerk-id="user-button"
              appearance={{
                elements: {
                  userButtonAvatarBox: 'h-20 w-20',
                },
              }}
            />
          </div>
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-3">
              <h3 className="text-2xl font-bold">
                {admin.firstName} {admin.lastName}
              </h3>
              <Badge className="bg-orange-600 text-white">
                <Shield className="h-3 w-3 mr-1" />
                {admin.role}
              </Badge>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Mail className="h-4 w-4" />
              <span>{admin.email}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <Calendar className="h-4 w-4" />
              <span>Administrator since {format(admin.createdAt, 'MMMM dd, yyyy')}</span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="pt-6 border-t">
          <h4 className="text-sm font-medium mb-3">Quick Actions</h4>
          <p className="text-sm text-muted-foreground mb-3">
            Click your profile picture above to access security settings, change password, and manage two-factor authentication.
          </p>
          <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
            <Lock className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              Account security is managed through Clerk Authentication
            </span>
          </div>
        </div>

        {/* Admin Privileges */}
        <div className="pt-6 border-t">
          <h4 className="text-sm font-medium mb-3">Administrator Privileges</h4>
          <div className="space-y-2 text-sm text-muted-foreground">
            <div className="flex items-start gap-2">
              <Shield className="h-4 w-4 mt-0.5 text-orange-600" />
              <span>Full access to all system data and operations</span>
            </div>
            <div className="flex items-start gap-2">
              <Shield className="h-4 w-4 mt-0.5 text-orange-600" />
              <span>Manage users, agencies, and contacts</span>
            </div>
            <div className="flex items-start gap-2">
              <Shield className="h-4 w-4 mt-0.5 text-orange-600" />
              <span>Import/export data and system configurations</span>
            </div>
            <div className="flex items-start gap-2">
              <Shield className="h-4 w-4 mt-0.5 text-orange-600" />
              <span>Monitor system health and user activity</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
