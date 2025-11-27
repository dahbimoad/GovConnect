'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import dynamic from 'next/dynamic';
import type { ApexOptions } from 'apexcharts';
import { Activity, Unlock } from 'lucide-react';
import { useTheme } from 'next-themes';

const Chart = dynamic(() => import('react-apexcharts'), { ssr: false });

interface UnlockActivityChartProps {
  data: {
    date: string;
    unlocks: number;
  }[];
  totalUnlocksThisWeek: number;
  topAgencies: {
    agencyName: string;
    unlocks: number;
  }[];
  topRegions: {
    state: string;
    unlocks: number;
  }[];
  unlocksByTier: {
    FREE: number;
    PRO: number;
    ENTERPRISE: number;
  };
}

export function UnlockActivityChart({ data, totalUnlocksThisWeek, topAgencies, topRegions, unlocksByTier }: UnlockActivityChartProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const options: ApexOptions = {
    chart: {
      type: 'bar',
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
    colors: ['#3b82f6'],
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: '55%',
        borderRadius: 4,
        borderRadiusApplication: 'end',
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      show: true,
      width: 2,
      colors: ['transparent'],
    },
    grid: {
      strokeDashArray: 5,
      borderColor: isDark ? '#374151' : '#e5e7eb',
      xaxis: {
        lines: {
          show: false,
        },
      },
    },
    xaxis: {
      categories: data.map(d => d.date),
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: false,
      },
      labels: {
        style: {
          colors: isDark ? '#9ca3af' : '#6b7280',
        },
      },
    },
    yaxis: {
      labels: {
        style: {
          colors: isDark ? '#9ca3af' : '#6b7280',
        },
      },
    },
    fill: {
      opacity: 1,
    },
    tooltip: {
      y: {
        formatter: (val: number) => `${val} unlocks`,
      },
    },
  };

  const series = [
    {
      name: 'Unlocks',
      data: data.map(d => d.unlocks),
    },
  ];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Unlock className="h-5 w-5 text-primary" />
            <div>
              <CardTitle>Contact Unlocks</CardTitle>
              <CardDescription>Daily unlock activity over the last 7 days</CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2 text-primary">
            <Activity className="h-4 w-4" />
            <span className="text-sm font-medium">{totalUnlocksThisWeek} this week</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="-ml-4">
          <Chart options={options} series={series} type="bar" height={220} />
        </div>

        {/* Top Agencies and Regions - Professional Rankings */}
        <div className="space-y-6 mt-6 pt-6 border-t">
          {/* Top Row: Agencies and Regions */}
          <div className="grid grid-cols-2 gap-6">
            {/* Top Agencies Ranking */}
            <div>
              <h4 className="text-sm font-semibold mb-4 flex items-center gap-2 text-foreground">
                <div className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                Top Agencies by Unlocks
              </h4>
              {topAgencies.length === 0 ? (
                <div className="flex items-center justify-center py-8 text-xs text-muted-foreground bg-muted/30 rounded-lg border border-dashed">
                  No unlock data available
                </div>
              ) : (
                <TopAgenciesRanking data={topAgencies} />
              )}
            </div>

            {/* Top Regions Ranking */}
            <div>
              <h4 className="text-sm font-semibold mb-4 flex items-center gap-2 text-foreground">
                <div className="h-1.5 w-1.5 rounded-full bg-green-500" />
                Top Regions by Unlocks
              </h4>
              {topRegions.length === 0 ? (
                <div className="flex items-center justify-center py-8 text-xs text-muted-foreground bg-muted/30 rounded-lg border border-dashed">
                  No unlock data available
                </div>
              ) : (
                <TopRegionsRanking data={topRegions} />
              )}
            </div>
          </div>

          {/* Bottom Row: Unlocks by Tier (Full Width) */}
          <div className="pt-6 border-t">
            <h4 className="text-sm font-semibold mb-4 flex items-center gap-2">
              <div className="h-1.5 w-1.5 rounded-full bg-purple-500" />
              Unlocks by User Tier
            </h4>
            <UnlocksByTierChart data={unlocksByTier} isDark={isDark} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Professional Top Agencies Ranking List
function TopAgenciesRanking({ data }: { data: { agencyName: string; unlocks: number }[] }) {
  if (!data || data.length === 0) return null;
  
  const maxUnlocks = Math.max(...data.map(d => d.unlocks));
  const totalUnlocks = data.reduce((sum, d) => sum + d.unlocks, 0);

  return (
    <div className="space-y-3">
      {data.map((agency, index) => {
        const percentage = maxUnlocks > 0 ? (agency.unlocks / maxUnlocks) * 100 : 0;
        const sharePercentage = totalUnlocks > 0 ? (agency.unlocks / totalUnlocks) * 100 : 0;
        
        return (
          <div
            key={agency.agencyName}
            className="group relative flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-all duration-200 border border-transparent hover:border-blue-200 dark:hover:border-blue-800"
          >
            {/* Rank Badge */}
            <div className={`flex items-center justify-center w-7 h-7 rounded-md font-bold text-xs shrink-0 transition-all duration-200 ${
              index === 0 
                ? 'bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-sm' 
                : index === 1 
                ? 'bg-gradient-to-br from-slate-300 to-slate-400 text-slate-900 shadow-sm'
                : index === 2
                ? 'bg-gradient-to-br from-amber-600 to-amber-700 text-white shadow-sm'
                : 'bg-muted text-muted-foreground'
            }`}>
              #{index + 1}
            </div>

            {/* Agency Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <h5 className="text-sm font-medium text-foreground truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {agency.agencyName}
                </h5>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                    {agency.unlocks}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    ({sharePercentage.toFixed(1)}%)
                  </span>
                </div>
              </div>
              
              {/* Progress Bar */}
              <div className="relative h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Professional Top Regions Ranking List
function TopRegionsRanking({ data }: { data: { state: string; unlocks: number }[] }) {
  if (!data || data.length === 0) return null;
  
  const maxUnlocks = Math.max(...data.map(d => d.unlocks));
  const totalUnlocks = data.reduce((sum, d) => sum + d.unlocks, 0);

  return (
    <div className="space-y-3">
      {data.map((region, index) => {
        const percentage = maxUnlocks > 0 ? (region.unlocks / maxUnlocks) * 100 : 0;
        const sharePercentage = totalUnlocks > 0 ? (region.unlocks / totalUnlocks) * 100 : 0;
        
        return (
          <div
            key={region.state}
            className="group relative flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-all duration-200 border border-transparent hover:border-green-200 dark:hover:border-green-800"
          >
            {/* Rank Badge */}
            <div className={`flex items-center justify-center w-7 h-7 rounded-md font-bold text-xs shrink-0 transition-all duration-200 ${
              index === 0 
                ? 'bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-sm' 
                : index === 1 
                ? 'bg-gradient-to-br from-slate-300 to-slate-400 text-slate-900 shadow-sm'
                : index === 2
                ? 'bg-gradient-to-br from-amber-600 to-amber-700 text-white shadow-sm'
                : 'bg-muted text-muted-foreground'
            }`}>
              #{index + 1}
            </div>

            {/* Region Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <h5 className="text-sm font-medium text-foreground truncate group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors">
                  {region.state}
                </h5>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-semibold text-green-600 dark:text-green-400">
                    {region.unlocks}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    ({sharePercentage.toFixed(1)}%)
                  </span>
                </div>
              </div>
              
              {/* Progress Bar */}
              <div className="relative h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-green-500 to-green-600 rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Unlocks by Tier Horizontal Bar Chart (Full Width)
function UnlocksByTierChart({ data, isDark }: { data: { FREE: number; PRO: number; ENTERPRISE: number }; isDark: boolean }) {
  const total = data.FREE + data.PRO + data.ENTERPRISE;
  
  const options: ApexOptions = {
    chart: {
      type: 'bar',
      fontFamily: 'inherit',
      toolbar: {
        show: false,
      },
      background: 'transparent',
      foreColor: isDark ? '#9ca3af' : '#6b7280',
      stacked: true,
      stackType: '100%',
    },
    theme: {
      mode: isDark ? 'dark' : 'light',
    },
    colors: ['#3b82f6', '#8b5cf6', '#f59e0b'],
    plotOptions: {
      bar: {
        horizontal: true,
        borderRadius: 8,
        borderRadiusApplication: 'end',
        barHeight: '50%',
      },
    },
    dataLabels: {
      enabled: true,
      formatter: function(val, opts) {
        const value = opts.w.config.series[opts.seriesIndex].data[opts.dataPointIndex];
        const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
        return `${value} (${percentage}%)`;
      },
      style: {
        fontSize: '12px',
        fontWeight: 600,
        colors: ['#fff'],
      },
    },
    grid: {
      show: false,
    },
    xaxis: {
      categories: ['User Tiers'],
      labels: {
        show: false,
      },
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: false,
      },
    },
    yaxis: {
      show: false,
    },
    legend: {
      show: true,
      position: 'bottom',
      horizontalAlign: 'center',
      fontSize: '12px',
      fontWeight: 500,
      markers: {
        size: 6,
        shape: 'circle',
      },
      itemMargin: {
        horizontal: 20,
      },
    },
    tooltip: {
      y: {
        formatter: (val: number) => {
          const percentage = total > 0 ? ((val / total) * 100).toFixed(1) : 0;
          return `${val} unlocks (${percentage}%)`;
        },
      },
    },
  };

  const series = [
    {
      name: 'Free',
      data: [data.FREE],
    },
    {
      name: 'Pro',
      data: [data.PRO],
    },
    {
      name: 'Enterprise',
      data: [data.ENTERPRISE],
    },
  ];

  return (
    <div className="-ml-4">
      <Chart options={options} series={series} type="bar" height={120} />
    </div>
  );
}

