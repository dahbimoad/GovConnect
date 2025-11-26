'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UserButton } from '@clerk/nextjs';
import { Button } from '@/components/ui/button';
import { User, Mail, Calendar, Shield, Key } from 'lucide-react';
import { format } from 'date-fns';

interface AccountSectionProps {
  user: {
    firstName: string | null;
    lastName: string | null;
    email: string;
    createdAt: Date;
  };
}

export function AccountSection({ user }: AccountSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5" />
          Account Information
        </CardTitle>
        <CardDescription>
          Your profile details and quick access to account settings
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-start gap-4">
          <div className="mt-1">
            <UserButton
              appearance={{
                elements: {
                  avatarBox: 'w-20 h-20',
                },
              }}
            />
          </div>
          <div className="flex-1 space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Full Name</p>
              <p className="text-lg font-semibold">
                {user.firstName} {user.lastName}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Email Address</p>
                <p className="text-sm font-medium">{user.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Member Since</p>
                <p className="text-sm font-medium">
                  {format(new Date(user.createdAt), 'MMMM dd, yyyy')}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="pt-6 border-t space-y-3">
          <h4 className="text-sm font-medium text-muted-foreground">Quick Actions</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => {
                const userButton = document.querySelector('.cl-userButtonTrigger') as HTMLButtonElement;
                userButton?.click();
              }}
            >
              <Shield className="h-4 w-4 mr-2" />
              Security Settings
            </Button>
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => {
                const userButton = document.querySelector('.cl-userButtonTrigger') as HTMLButtonElement;
                userButton?.click();
              }}
            >
              <Key className="h-4 w-4 mr-2" />
              Change Password
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            These buttons open your account menu for password changes, 2FA setup, and more security options.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
