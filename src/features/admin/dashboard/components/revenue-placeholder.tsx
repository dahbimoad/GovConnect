'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { DollarSign, TrendingUp, CreditCard, Wallet } from 'lucide-react';

export function RevenuePlaceholder() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-primary" />
            <div>
              <CardTitle>Revenue Analytics</CardTitle>
              <CardDescription>Track revenue, subscriptions, and payment metrics</CardDescription>
            </div>
          </div>
          <Badge variant="secondary" className="bg-amber-500/10 text-amber-600 dark:text-amber-400">
            Coming Soon
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-6 md:grid-cols-2">
          {/* Revenue Metrics Grid */}
          <div className="space-y-4">
            <div className="rounded-lg border border-dashed p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="rounded-full bg-green-500/10 p-2">
                    <TrendingUp className="h-4 w-4 text-green-600" />
                  </div>
                  <span className="text-sm font-medium text-muted-foreground">Monthly Recurring Revenue</span>
                </div>
              </div>
              <div className="text-2xl font-bold text-muted-foreground/50">$0.00</div>
              <p className="text-xs text-muted-foreground">Stripe integration required</p>
            </div>

            <div className="rounded-lg border border-dashed p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="rounded-full bg-purple-500/10 p-2">
                    <CreditCard className="h-4 w-4 text-purple-600" />
                  </div>
                  <span className="text-sm font-medium text-muted-foreground">Active Subscriptions</span>
                </div>
              </div>
              <div className="text-2xl font-bold text-muted-foreground/50">0</div>
              <p className="text-xs text-muted-foreground">Payment gateway integration pending</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-lg border border-dashed p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="rounded-full bg-blue-500/10 p-2">
                    <Wallet className="h-4 w-4 text-blue-600" />
                  </div>
                  <span className="text-sm font-medium text-muted-foreground">Total Revenue</span>
                </div>
              </div>
              <div className="text-2xl font-bold text-muted-foreground/50">$0.00</div>
              <p className="text-xs text-muted-foreground">Lifetime platform revenue</p>
            </div>

            <div className="rounded-lg border border-dashed p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="rounded-full bg-amber-500/10 p-2">
                    <DollarSign className="h-4 w-4 text-amber-600" />
                  </div>
                  <span className="text-sm font-medium text-muted-foreground">Average Revenue Per User</span>
                </div>
              </div>
              <div className="text-2xl font-bold text-muted-foreground/50">$0.00</div>
              <p className="text-xs text-muted-foreground">ARPU calculation</p>
            </div>
          </div>
        </div>

        {/* Future Features List */}
        <div className="mt-6 rounded-lg bg-muted/50 p-4">
          <h4 className="text-sm font-semibold mb-3">Planned Features:</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="text-primary mt-0.5">•</span>
              <span>Real-time revenue tracking with Stripe integration</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary mt-0.5">•</span>
              <span>Subscription lifecycle management (trials, renewals, cancellations)</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary mt-0.5">•</span>
              <span>Revenue forecasting and growth projections</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary mt-0.5">•</span>
              <span>Churn rate analysis and retention metrics</span>
            </li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}

