import { UserRole } from '@prisma/client';
import { Badge } from '@/components/ui/badge';
import { Shield, User } from 'lucide-react';

interface UserRoleBadgeProps {
    role: UserRole;
}

export function UserRoleBadge({ role }: UserRoleBadgeProps) {
    if (role === UserRole.ADMIN) {
        return (
            <Badge variant="default" className="gap-1">
                <Shield className="h-3 w-3" />
                Admin
            </Badge>
        );
    }

    return (
        <Badge variant="secondary" className="gap-1">
            <User className="h-3 w-3" />
            User
        </Badge>
    );
}
