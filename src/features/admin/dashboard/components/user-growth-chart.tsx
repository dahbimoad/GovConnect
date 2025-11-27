'use client';

import dynamic from 'next/dynamic';
import type { ApexOptions } from 'apexcharts';
import { TrendingUp } from 'lucide-react';
import { useTheme } from 'next-themes';

const Chart = dynamic(() => import('react-apexcharts'), { ssr: false });

interface UserGrowthChartProps {
  data: {
    month: string;
    users: number;
  }[];
  newUsersThisMonth: number;
}

export function UserGrowthChart({ data, newUsersThisMonth }: UserGrowthChartProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const options: ApexOptions = {
    chart: {
      type: 'area',
      fontFamily: 'inherit',
      toolbar: {
        show: false,
      },
      zoom: {
        enabled: false,
      },
      background: 'transparent',
      foreColor: isDark ? '#9ca3af' : '#6b7280',
    },
    theme: {
      mode: isDark ? 'dark' : 'light',
    },
    colors: ['#3b82f6'],
    stroke: {
      curve: 'smooth',
      width: 3,
    },
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.4,
        opacityTo: 0.1,
        stops: [0, 90, 100],
      },
    },
    dataLabels: {
      enabled: false,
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
      categories: data.map(d => d.month),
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
    tooltip: {
      x: {
        show: true,
      },
      y: {
        formatter: (val: number) => `${val} new users`,
      },
    },
  };

  const series = [
    {
      name: 'New Users',
      data: data.map(d => d.users),
    },
  ];

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-muted-foreground">New user registrations over the last 6 months</p>
        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-lg">
          <TrendingUp className="h-4 w-4" />
          <span className="text-sm font-semibold">+{newUsersThisMonth} this month</span>
        </div>
      </div>
      <div className="-ml-4">
        <Chart options={options} series={series} type="area" height={280} />
      </div>
    </>
  );
}

