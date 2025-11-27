'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import dynamic from 'next/dynamic';
import type { ApexOptions } from 'apexcharts';
import { Zap, Rocket, Crown, PieChart } from 'lucide-react';
import { useTheme } from 'next-themes';

const Chart = dynamic(() => import('react-apexcharts'), { ssr: false });

interface TierDistributionChartProps {
  data: {
    FREE: number;
    PRO: number;
    ENTERPRISE: number;
  };
}

export function TierDistributionChart({ data }: TierDistributionChartProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const total = data.FREE + data.PRO + data.ENTERPRISE;
  
  const options: ApexOptions = {
    chart: {
      type: 'donut',
      fontFamily: 'inherit',
      toolbar: {
        show: false,
      },
      background: 'transparent',
      foreColor: isDark ? '#9ca3af' : '#6b7280',
    },
    theme: {
      mode: isDark ? 'dark' : 'light',
    },
    labels: ['Free', 'Pro', 'Enterprise'],
    colors: ['#3b82f6', '#8b5cf6', '#f59e0b'],
    plotOptions: {
      pie: {
        startAngle: 0,
        endAngle: 360,
        donut: {
          size: '70%',
          labels: {
            show: true,
            total: {
              show: true,
              label: 'Total Users',
              fontSize: '14px',
              fontWeight: 500,
              color: isDark ? '#9ca3af' : '#6b7280',
              formatter: () => total.toString(),
            },
          },
        },
      },
    },
    stroke: {
      show: false,
    },
    dataLabels: {
      enabled: false,
    },
    legend: {
      show: false,
    },
    tooltip: {
      y: {
        formatter: (val: number) => `${val} users`,
      },
    },
  };

  const series = [data.FREE, data.PRO, data.ENTERPRISE];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <PieChart className="h-5 w-5 text-primary" />
          <div>
            <CardTitle>Tier Distribution</CardTitle>
            <CardDescription>User breakdown by subscription tier</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center gap-6">
          <div className="-ml-2">
            <Chart options={options} series={series} type="donut" height={240} width={240} />
          </div>
          
          {/* Legend */}
          <div className="grid grid-cols-3 gap-6 w-full">
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">Free</span>
              </div>
              <div className="text-2xl font-bold">{data.FREE}</div>
              <div className="text-xs text-muted-foreground">
                {total > 0 ? Math.round((data.FREE / total) * 100) : 0}%
              </div>
            </div>
            
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-2">
                <Rocket className="h-4 w-4 text-purple-600" />
                <span className="text-sm font-medium">Pro</span>
              </div>
              <div className="text-2xl font-bold">{data.PRO}</div>
              <div className="text-xs text-muted-foreground">
                {total > 0 ? Math.round((data.PRO / total) * 100) : 0}%
              </div>
            </div>
            
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-2">
                <Crown className="h-4 w-4 text-amber-600" />
                <span className="text-sm font-medium">Enterprise</span>
              </div>
              <div className="text-2xl font-bold">{data.ENTERPRISE}</div>
              <div className="text-xs text-muted-foreground">
                {total > 0 ? Math.round((data.ENTERPRISE / total) * 100) : 0}%
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

