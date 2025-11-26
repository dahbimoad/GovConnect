'use client';

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, X, Zap, Rocket, Crown, Loader2 } from 'lucide-react';
import { UserTier } from '@/lib/types/user.type';
import { useState } from 'react';
import { toast } from 'sonner';

type UpgradeModalProps = {
    isOpen: boolean;
    onClose: () => void;
    currentTier: UserTier;
    onUpgrade: (tier: UserTier) => Promise<void>;
    tierLimits?: {
        FREE: number;
        PRO: number;
        ENTERPRISE: number;
    };
};

// Get tier features from props (avoids hydration issues)
const getTierFeatures = (limits: { FREE: number; PRO: number; ENTERPRISE: number }) => ({
    [UserTier.FREE]: {
        name: 'Free',
        icon: Zap,
        color: 'text-blue-500',
        price: '$0',
        period: 'forever',
        unlocks: `${limits.FREE} unlocks/day`,
        features: [
            { text: `${limits.FREE} contact unlocks per day`, included: true },
            { text: 'Access to all agencies', included: true },
            { text: 'Basic search filters', included: true },
            { text: 'Email & phone reveal', included: true },
            { text: 'Advanced filters', included: false },
            { text: 'Bulk export', included: false },
            { text: 'Priority support', included: false },
        ],
    },
    [UserTier.PRO]: {
        name: 'Pro',
        icon: Rocket,
        color: 'text-purple-500',
        price: '$29',
        period: 'per month',
        unlocks: `${limits.PRO} unlocks/day`,
        features: [
            { text: `${limits.PRO} contact unlocks per day`, included: true },
            { text: 'Access to all agencies', included: true },
            { text: 'Basic search filters', included: true },
            { text: 'Email & phone reveal', included: true },
            { text: 'Advanced filters', included: true },
            { text: 'CSV export', included: true },
            { text: 'Priority support', included: false },
        ],
    },
    [UserTier.ENTERPRISE]: {
        name: 'Enterprise',
        icon: Crown,
        color: 'text-amber-500',
        price: '$99',
        period: 'per month',
        unlocks: 'Unlimited',
        features: [
            { text: 'Unlimited contact unlocks', included: true },
            { text: 'Access to all agencies', included: true },
            { text: 'Basic search filters', included: true },
            { text: 'Email & phone reveal', included: true },
            { text: 'Advanced filters', included: true },
            { text: 'Bulk CSV export', included: true },
            { text: 'Priority support', included: true },
        ],
    },
});

export function UpgradeModal({ isOpen, onClose, currentTier, onUpgrade, tierLimits }: UpgradeModalProps) {
    const [isUpgrading, setIsUpgrading] = useState(false);
    
    // Default limits if not provided
    const limits = tierLimits || { FREE: 50, PRO: 500, ENTERPRISE: 999999 };
    const tierFeatures = getTierFeatures(limits);

    const handleUpgrade = async (tier: UserTier) => {
        if (tier === currentTier) return;

        setIsUpgrading(true);
        try {
            await onUpgrade(tier);
            // Success message handled by parent component
            onClose();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Failed to upgrade');
        } finally {
            setIsUpgrading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-2xl">Upgrade Your Plan</DialogTitle>
                    <DialogDescription>
                        Unlock more contacts per day and access advanced features
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 md:grid-cols-3 mt-6">
                    {(Object.keys(tierFeatures) as UserTier[]).map((tier) => {
                        const config = tierFeatures[tier];
                        const Icon = config.icon;
                        const isCurrent = tier === currentTier;
                        const isDowngrade = 
                            (currentTier === UserTier.PRO && tier === UserTier.FREE) ||
                            (currentTier === UserTier.ENTERPRISE && (tier === UserTier.FREE || tier === UserTier.PRO));

                        return (
                            <div
                                key={tier}
                                className={`relative rounded-lg border-2 p-6 ${
                                    isCurrent 
                                        ? 'border-primary bg-primary/5' 
                                        : tier === UserTier.PRO 
                                        ? 'border-purple-500/50' 
                                        : 'border-border'
                                }`}
                            >
                                {isCurrent && (
                                    <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                                        Current Plan
                                    </Badge>
                                )}

                                {tier === UserTier.PRO && !isCurrent && (
                                    <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-purple-500">
                                        Most Popular
                                    </Badge>
                                )}

                                <div className="space-y-4">
                                    <div className="flex items-center gap-2">
                                        <Icon className={`size-6 ${config.color}`} />
                                        <h3 className="text-xl font-bold">{config.name}</h3>
                                    </div>

                                    <div>
                                        <div className="flex items-baseline gap-1">
                                            <span className="text-3xl font-bold">{config.price}</span>
                                            <span className="text-muted-foreground text-sm">/{config.period}</span>
                                        </div>
                                        <p className={`text-sm font-medium mt-1 ${config.color}`}>
                                            {config.unlocks}
                                        </p>
                                    </div>

                                    <ul className="space-y-2">
                                        {config.features.map((feature, idx) => (
                                            <li key={idx} className="flex items-start gap-2 text-sm">
                                                {feature.included ? (
                                                    <Check className="size-4 text-green-500 mt-0.5 flex-shrink-0" />
                                                ) : (
                                                    <X className="size-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                                                )}
                                                <span className={feature.included ? '' : 'text-muted-foreground'}>
                                                    {feature.text}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>

                                    <Button
                                        className={`w-full ${tier === UserTier.ENTERPRISE && !isCurrent ? 'bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white border-0' : ''}`}
                                        variant={isCurrent ? 'outline' : tier === UserTier.PRO ? 'default' : tier === UserTier.ENTERPRISE ? 'default' : 'outline'}
                                        disabled={isCurrent || isDowngrade || isUpgrading}
                                        onClick={() => handleUpgrade(tier)}
                                    >
                                        {isUpgrading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        {isCurrent 
                                            ? 'Current Plan' 
                                            : isDowngrade 
                                            ? 'Not Available' 
                                            : isUpgrading
                                            ? 'Processing...'
                                            : `Upgrade to ${config.name}`}
                                    </Button>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="mt-6 rounded-lg border bg-muted/50 p-4">
                    <p className="text-sm text-muted-foreground text-center">
                        💡 <strong>Note:</strong> This is a demo. No actual payment is processed. 
                        Clicking upgrade will instantly change your tier.
                    </p>
                </div>
            </DialogContent>
        </Dialog>
    );
}
