'use client';

import dynamic from 'next/dynamic';
import type { ApexOptions } from 'apexcharts';
import { Building2, Contact } from 'lucide-react';
import { useTheme } from 'next-themes';

const Chart = dynamic(() => import('react-apexcharts'), { ssr: false });

interface GeographicDistributionChartProps {
  data: {
    state: string;
    agencyCount: number;
    contactCount: number;
  }[];
}

export function GeographicDistributionChart({ data }: GeographicDistributionChartProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const options: ApexOptions = {
    chart: {
      type: 'bar',
      fontFamily: 'inherit',
      toolbar: {
        show: false,
      },
      stacked: false,
      background: 'transparent',
      foreColor: isDark ? '#9ca3af' : '#6b7280',
    },
    theme: {
      mode: isDark ? 'dark' : 'light',
    },
    colors: ['#3b82f6', '#10b981'],
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: '70%',
        borderRadius: 6,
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
      yaxis: {
        lines: {
          show: true,
        },
      },
    },
    xaxis: {
      categories: data.map(d => d.state),
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: false,
      },
      labels: {
        style: {
          colors: isDark ? '#9ca3af' : '#6b7280',
          fontSize: '12px',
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
    legend: {
      show: true,
      position: 'top',
      horizontalAlign: 'left',
      fontSize: '14px',
      fontFamily: 'inherit',
      fontWeight: 500,
      markers: {
        size: 5,
        shape: 'circle',
      },
    },
    fill: {
      opacity: 1,
    },
    tooltip: {
      y: {
        formatter: (val: number) => val.toLocaleString(),
      },
    },
  };

  const series = [
    {
      name: 'Agencies',
      data: data.map(d => d.agencyCount),
    },
    {
      name: 'Contacts',
      data: data.map(d => d.contactCount),
    },
  ];

  // Calculate totals
  const totalAgencies = data.reduce((sum, d) => sum + d.agencyCount, 0);
  const totalContacts = data.reduce((sum, d) => sum + d.contactCount, 0);

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-muted-foreground">Top 10 states with most agencies and contacts</p>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-primary/10 px-3 py-1.5 rounded-lg">
            <Building2 className="h-4 w-4 text-primary" />
            <span className="text-sm font-semibold">{totalAgencies} Agencies</span>
          </div>
          <div className="flex items-center gap-2 bg-emerald-500/10 px-3 py-1.5 rounded-lg">
            <Contact className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <span className="text-sm font-semibold">{totalContacts.toLocaleString()} Contacts</span>
          </div>
        </div>
      </div>
        {data.length === 0 ? (
          <div className="flex items-center justify-center py-12 text-muted-foreground text-sm">
            No geographic data available
          </div>
        ) : (
          <div className="-ml-4">
            <Chart options={options} series={series} type="bar" height={320} />
          </div>
        )}
    </>
  );
}

