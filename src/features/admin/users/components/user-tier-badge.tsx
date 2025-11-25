import { UserTier } from '@prisma/client';
import { Badge } from '@/components/ui/badge';
import { Star, Zap, Crown } from 'lucide-react';

interface UserTierBadgeProps {
    tier: UserTier;
}

export function UserTierBadge({ tier }: UserTierBadgeProps) {
    if (tier === UserTier.ENTERPRISE) {
        return (
            <Badge variant="default" className="gap-1 bg-purple-600 hover:bg-purple-700">
                <Crown className="h-3 w-3" />
                Enterprise
            </Badge>
        );
    }

    if (tier === UserTier.PRO) {
        return (
            <Badge variant="default" className="gap-1 bg-blue-600 hover:bg-blue-700">
                <Zap className="h-3 w-3" />
                Pro
            </Badge>
        );
    }

    return (
        <Badge variant="outline" className="gap-1">
            <Star className="h-3 w-3" />
            Free
        </Badge>
    );
}
