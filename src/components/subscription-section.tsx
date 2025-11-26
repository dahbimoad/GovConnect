'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UserTierBadge } from '@/features/admin/users/components/user-tier-badge';
import { UpgradeModal } from '@/components/upgrade-modal';
import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { upgradeUserTier } from '@/features/usage/actions/usage';
import { UserTier } from '@/lib/types/user.type';
import { TIER_LIMITS } from '@/lib/config/env';
import {
  Zap,
  TrendingUp,
  CheckCircle2,
  XCircle,
  AlertCircle,
  AlertTriangle,
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';

interface SubscriptionSectionProps {
  currentTier: UserTier;
  unlockCount: number;
  limit: number;
}

export function SubscriptionSection({
  currentTier,
  unlockCount,
  limit,
}: SubscriptionSectionProps) {
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const queryClient = useQueryClient();

  const handleUpgrade = async (tier: UserTier) => {
    const result = await upgradeUserTier(tier);

    if (result.status === 'ERROR') {
      throw new Error(result.message);
    }

    // Refresh user data and reload page
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['db-user'] }),
      queryClient.invalidateQueries({ queryKey: ['daily-usage'] }),
      queryClient.invalidateQueries({ queryKey: ['user-stats'] }),
      queryClient.invalidateQueries({ queryKey: ['contacts'] }),
      queryClient.invalidateQueries({ queryKey: ['usage-history'] }),
    ]);

    // Force page refresh to show updated tier
    window.location.reload();
  };

  const confirmCancelSubscription = async () => {
    setIsCancelling(true);
    setShowCancelDialog(false);
    
    try {
      const result = await upgradeUserTier(UserTier.FREE);

      if (result.status === 'ERROR') {
        throw new Error(result.message);
      }

      // Refresh user data
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['db-user'] }),
        queryClient.invalidateQueries({ queryKey: ['daily-usage'] }),
        queryClient.invalidateQueries({ queryKey: ['user-stats'] }),
        queryClient.invalidateQueries({ queryKey: ['contacts'] }),
        queryClient.invalidateQueries({ queryKey: ['usage-history'] }),
      ]);

      toast.success('Subscription cancelled. You are now on the Free tier.');
      
      // Force page refresh to show updated tier
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to cancel subscription');
      setIsCancelling(false);
    }
  };

  const tierFeatures = {
    [UserTier.FREE]: [
      { text: `${TIER_LIMITS.FREE} contact unlocks per day`, included: true },
      { text: 'Access to all agencies', included: true },
      { text: 'Basic search & filters', included: true },
      { text: 'CSV export', included: false },
      { text: 'Priority support', included: false },
    ],
    [UserTier.PRO]: [
      { text: `${TIER_LIMITS.PRO} contact unlocks per day`, included: true },
      { text: 'Access to all agencies', included: true },
      { text: 'Advanced search & filters', included: true },
      { text: 'CSV export', included: true },
      { text: 'Priority support', included: false },
    ],
    [UserTier.ENTERPRISE]: [
      { text: 'Unlimited contact unlocks', included: true },
      { text: 'Access to all agencies', included: true },
      { text: 'Advanced search & filters', included: true },
      { text: 'Bulk CSV export', included: true },
      { text: 'Priority support', included: true },
    ],
  };

  const usagePercentage = limit === 999999 ? 0 : (unlockCount / limit) * 100;
  const isNearLimit = usagePercentage >= 80;
  const canUpgrade = currentTier !== UserTier.ENTERPRISE;
  const canCancel = currentTier === UserTier.ENTERPRISE;

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Your Plan
              </CardTitle>
              <CardDescription>Manage your subscription and benefits</CardDescription>
            </div>
            <UserTierBadge tier={currentTier} />
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Current Usage */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Daily Usage</span>
              <span className="font-medium">
                {unlockCount} / {limit === 999999 ? '∞' : limit}
              </span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className={`h-full transition-all ${
                  isNearLimit ? 'bg-destructive' : 'bg-primary'
                }`}
                style={{ width: `${Math.min(usagePercentage, 100)}%` }}
              />
            </div>
            {isNearLimit && currentTier !== UserTier.ENTERPRISE && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  You&apos;re approaching your daily limit. Consider upgrading for more unlocks.
                </AlertDescription>
              </Alert>
            )}
          </div>

          {/* Current Plan Features */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium">Current Plan Features</h4>
            <ul className="space-y-2">
              {tierFeatures[currentTier].map((feature, index) => (
                <li key={index} className="flex items-center gap-2 text-sm">
                  {feature.included ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
                  ) : (
                    <XCircle className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  )}
                  <span
                    className={feature.included ? 'text-foreground' : 'text-muted-foreground'}
                  >
                    {feature.text}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
            {canUpgrade && (
              <Button onClick={() => setShowUpgradeModal(true)} className="flex-1">
                <TrendingUp className="h-4 w-4 mr-2" />
                {currentTier === UserTier.FREE ? 'Upgrade to Pro' : 'Upgrade to Enterprise'}
              </Button>
            )}
            {canCancel && (
              <Button
                variant="destructive"
                onClick={() => setShowCancelDialog(true)}
                disabled={isCancelling}
                className="flex-1"
              >
                {isCancelling ? 'Cancelling...' : 'Cancel Subscription'}
              </Button>
            )}
          </div>

          {/* Upgrade Benefits Preview */}
          {canUpgrade && (
            <div className="rounded-lg border bg-muted/50 p-4 space-y-2">
              <h4 className="text-sm font-medium flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                Why Upgrade?
              </h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                {currentTier === UserTier.FREE && (
                  <>
                    <li>• Get 10x more daily unlocks ({TIER_LIMITS.PRO} vs {TIER_LIMITS.FREE})</li>
                    <li>• Export contacts to CSV</li>
                    <li>• Advanced search filters</li>
                  </>
                )}
                {currentTier === UserTier.PRO && (
                  <>
                    <li>• Unlimited daily unlocks</li>
                    <li>• Priority support</li>
                    <li>• Bulk export capabilities</li>
                  </>
                )}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        currentTier={currentTier}
        onUpgrade={handleUpgrade}
        tierLimits={TIER_LIMITS}
      />

      {/* Cancel Subscription Dialog */}
      <AlertDialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Cancel Subscription
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-3 pt-2">
              <p>
                Are you sure you want to cancel your <strong>Enterprise</strong> subscription?
              </p>
              <div className="rounded-lg border bg-muted/50 p-3 space-y-2">
                <p className="text-sm font-medium text-foreground">You will lose access to:</p>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li>• Unlimited contact unlocks</li>
                  <li>• Priority support</li>
                  <li>• Bulk export capabilities</li>
                </ul>
              </div>
              <p className="text-sm">
                Your account will be immediately downgraded to the <strong>Free tier</strong> with {TIER_LIMITS.FREE} unlocks per day.
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep Subscription</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmCancelSubscription}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Cancel Subscription
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
