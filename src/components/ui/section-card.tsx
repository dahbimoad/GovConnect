import * as React from 'react';
import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface SectionCardProps {
  title: string;
  description?: string;
  icon: LucideIcon;
  iconColor?: 'blue' | 'purple' | 'indigo' | 'amber' | 'emerald' | 'violet' | 'green' | 'rose' | 'orange';
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
}

const iconColorClasses = {
  blue: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  purple: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
  indigo: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
  amber: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  emerald: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  violet: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
  green: 'bg-green-500/10 text-green-600 dark:text-green-400',
  rose: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
  orange: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
};

/**
 * SectionCard - A reusable Clerk-style card component with title and icon outside the card box
 * 
 * @example
 * ```tsx
 * <SectionCard
 *   title="User Growth"
 *   description="New registrations over time"
 *   icon={Users}
 *   iconColor="blue"
 *   action={<Badge>+10 this month</Badge>}
 * >
 *   <Chart data={data} />
 * </SectionCard>
 * ```
 */
export function SectionCard({
  title,
  description,
  icon: Icon,
  iconColor = 'blue',
  action,
  children,
  className,
  contentClassName,
}: SectionCardProps) {
  return (
    <div className={cn('space-y-3', className)}>
      {/* Header - Outside the card */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={cn('rounded-lg p-1.5', iconColorClasses[iconColor])}>
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">{title}</h3>
            {description && (
              <p className="text-xs text-muted-foreground">{description}</p>
            )}
          </div>
        </div>
        {action && <div>{action}</div>}
      </div>

      {/* Card Content */}
      <Card className="border-muted/40 bg-card/50 backdrop-blur-sm shadow-sm hover:shadow-md transition-all duration-200">
        <CardContent className={cn('pt-6', contentClassName)}>
          {children}
        </CardContent>
      </Card>
    </div>
  );
}

interface MetricCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon: LucideIcon;
  iconColor?: 'blue' | 'purple' | 'indigo' | 'amber' | 'emerald' | 'violet' | 'green' | 'rose' | 'orange';
  trend?: React.ReactNode;
  className?: string;
}

/**
 * MetricCard - A specialized SectionCard for displaying metrics/statistics
 * 
 * @example
 * ```tsx
 * <MetricCard
 *   title="Total Users"
 *   value={1234}
 *   description="Registered users"
 *   icon={Users}
 *   iconColor="blue"
 *   trend={<span className="text-emerald-600">+10%</span>}
 * />
 * ```
 */
export function MetricCard({
  title,
  value,
  description,
  icon: Icon,
  iconColor = 'blue',
  trend,
  className,
}: MetricCardProps) {
  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex items-center gap-2">
        <div className={cn('rounded-lg p-1.5', iconColorClasses[iconColor])}>
          <Icon className="h-4 w-4" />
        </div>
        <h3 className="text-sm font-semibold">{title}</h3>
      </div>
      <Card className="border-muted/40 bg-card/50 backdrop-blur-sm shadow-sm hover:shadow-md transition-all duration-200">
        <CardContent className="pt-6">
          <div className="text-3xl font-bold tracking-tight">
            {typeof value === 'number' ? value.toLocaleString() : value}
          </div>
          {(description || trend) && (
            <div className="flex items-center justify-between gap-2 mt-2">
              {description && (
                <p className="text-xs text-muted-foreground">{description}</p>
              )}
              {trend && <div className="text-xs">{trend}</div>}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
