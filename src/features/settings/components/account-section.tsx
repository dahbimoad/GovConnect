'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UserButton } from '@clerk/nextjs';
import { User, Mail, Calendar } from 'lucide-react';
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
          Manage your profile and security settings through your account menu
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-start gap-4">
          <div className="mt-1">
            <UserButton
              appearance={{
                elements: {
                  avatarBox: 'w-16 h-16',
                },
              }}
            />
          </div>
          <div className="flex-1 space-y-3">
            <div>
              <p className="text-sm text-muted-foreground">Full Name</p>
              <p className="font-medium">
                {user.firstName} {user.lastName}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Email Address</p>
                <p className="text-sm font-medium">{user.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Member Since</p>
                <p className="text-sm font-medium">
                  {format(new Date(user.createdAt), 'MMMM dd, yyyy')}
                </p>
              </div>
            </div>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-6 pt-6 border-t">
          Click your profile picture to manage security settings, password, and two-factor authentication
        </p>
      </CardContent>
    </Card>
  );
}
