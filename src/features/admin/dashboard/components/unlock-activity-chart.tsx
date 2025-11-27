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

        {/* Top Agencies and Regions Charts */}
        <div className="space-y-6 mt-6 pt-6 border-t">
          {/* Top Row: Agencies and Regions */}
          <div className="grid grid-cols-2 gap-6">
            {/* Top Agencies Chart */}
            <div>
              <h4 className="text-sm font-semibold mb-4 flex items-center gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                Top Agencies
              </h4>
              {topAgencies.length === 0 ? (
                <div className="flex items-center justify-center py-8 text-xs text-muted-foreground">
                  No data available
                </div>
              ) : (
                <TopAgenciesChart data={topAgencies} isDark={isDark} />
              )}
            </div>

            {/* Top Regions Chart */}
            <div>
              <h4 className="text-sm font-semibold mb-4 flex items-center gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-green-500" />
                Top Regions
              </h4>
              {topRegions.length === 0 ? (
                <div className="flex items-center justify-center py-8 text-xs text-muted-foreground">
                  No data available
                </div>
              ) : (
                <TopRegionsChart data={topRegions} isDark={isDark} />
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

// Top Agencies Horizontal Bar Chart
function TopAgenciesChart({ data, isDark }: { data: { agencyName: string; unlocks: number }[]; isDark: boolean }) {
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
        horizontal: true,
        borderRadius: 6,
        borderRadiusApplication: 'end',
        barHeight: '60%',
        distributed: false,
      },
    },
    dataLabels: {
      enabled: true,
      style: {
        fontSize: '11px',
        fontWeight: 600,
        colors: ['#fff'],
      },
      offsetX: -20,
    },
    grid: {
      show: false,
    },
    xaxis: {
      categories: data.map(d => d.agencyName.length > 25 ? d.agencyName.substring(0, 25) + '...' : d.agencyName),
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
      labels: {
        style: {
          fontSize: '11px',
          fontWeight: 500,
        },
        maxWidth: 150,
      },
    },
    tooltip: {
      y: {
        formatter: (val: number) => `${val} unlocks`,
        title: {
          formatter: (seriesName: string) => '',
        },
      },
      custom: function({ series, seriesIndex, dataPointIndex }) {
        const agency = data[dataPointIndex];
        return `
          <div class="px-3 py-2 text-xs">
            <div class="font-semibold mb-1">${agency.agencyName}</div>
            <div class="text-muted-foreground">${series[seriesIndex][dataPointIndex]} unlocks</div>
          </div>
        `;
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
    <div className="-ml-4">
      <Chart options={options} series={series} type="bar" height={180} />
    </div>
  );
}

// Top Regions Horizontal Bar Chart
function TopRegionsChart({ data, isDark }: { data: { state: string; unlocks: number }[]; isDark: boolean }) {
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
    colors: ['#10b981'],
    plotOptions: {
      bar: {
        horizontal: true,
        borderRadius: 6,
        borderRadiusApplication: 'end',
        barHeight: '60%',
        distributed: false,
      },
    },
    dataLabels: {
      enabled: true,
      style: {
        fontSize: '11px',
        fontWeight: 600,
        colors: ['#fff'],
      },
      offsetX: -20,
    },
    grid: {
      show: false,
    },
    xaxis: {
      categories: data.map(d => d.state),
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
      labels: {
        style: {
          fontSize: '11px',
          fontWeight: 500,
        },
      },
    },
    tooltip: {
      y: {
        formatter: (val: number) => `${val} unlocks`,
        title: {
          formatter: (seriesName: string) => '',
        },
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
    <div className="-ml-4">
      <Chart options={options} series={series} type="bar" height={180} />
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

