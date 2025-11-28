import { UserTier } from '@prisma/client';
import { Badge } from '@/components/ui/badge';
import { Zap, Rocket, Crown } from 'lucide-react';

interface UserTierBadgeProps {
    tier: UserTier;
}

export function UserTierBadge({ tier }: UserTierBadgeProps) {
    if (tier === UserTier.ENTERPRISE) {
        return (
            <Badge className="gap-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20">
                <Crown className="h-3 w-3" />
                Enterprise
            </Badge>
        );
    }

    if (tier === UserTier.PRO) {
        return (
            <Badge className="gap-1 bg-purple-500/10 text-purple-600 dark:text-purple-400 hover:bg-purple-500/20">
                <Rocket className="h-3 w-3" />
                Pro
            </Badge>
        );
    }

    return (
        <Badge className="gap-1 bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20">
            <Zap className="h-3 w-3" />
            Free
        </Badge>
    );
}
