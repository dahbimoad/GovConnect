import { UserStatus } from '@prisma/client';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle } from 'lucide-react';

interface UserStatusBadgeProps {
    status: UserStatus;
}

export function UserStatusBadge({ status }: UserStatusBadgeProps) {
    if (status === UserStatus.SUSPENDED) {
        return (
            <Badge variant="destructive" className="gap-1">
                <XCircle className="h-3 w-3" />
                Suspended
            </Badge>
        );
    }

    return (
        <Badge variant="default" className="gap-1 bg-green-600 hover:bg-green-700">
            <CheckCircle className="h-3 w-3" />
            Active
        </Badge>
    );
}
