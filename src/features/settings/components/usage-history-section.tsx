'use client';

import { useState } from 'react';
import { SectionCard } from '@/components/ui/section-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useUsageHistory } from '../hooks/use-settings';
import { exportUsageHistory } from '../actions/settings';
import {
  History,
  Download,
  Search,
  Calendar as CalendarIcon,
  Mail,
  Building2,
  MapPin,
  X,
  Loader2,
} from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import type { DateRange } from 'react-day-picker';

export function UsageHistorySection() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [isExporting, setIsExporting] = useState(false);

  const pageSize = 10;

  const { data: response, isLoading } = useUsageHistory({
    page,
    pageSize,
    startDate: dateRange?.from,
    endDate: dateRange?.to,
    search: search || undefined,
  });

  const data = response?.status === 'SUCCESS' ? response.data : null;

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const response = await exportUsageHistory({ 
        startDate: dateRange?.from, 
        endDate: dateRange?.to 
      });

      if (response.status === 'ERROR') {
        throw new Error(response.message);
      }

      // Create blob and download
      const blob = new Blob([response.data!], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `usage-history-${format(new Date(), 'yyyy-MM-dd')}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      toast.success('Export complete!', {
        description: `Downloaded ${data?.total || 0} ${data?.total === 1 ? 'record' : 'records'} to CSV`,
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to export');
    } finally {
      setIsExporting(false);
    }
  };

  const clearFilters = () => {
    setSearch('');
    setDateRange(undefined);
    setPage(1);
  };

  const hasFilters = search || dateRange?.from || dateRange?.to;

  const headerAction = (
    <div className="flex items-center gap-2">
      {data && data.total > 0 && (
        <Badge variant="secondary" className="text-xs">
          {data.total} {data.total === 1 ? 'unlock' : 'unlocks'}
        </Badge>
      )}
      <Button
        onClick={handleExport}
        disabled={isExporting || !data || data.total === 0}
        variant="outline"
        size="sm"
      >
        {isExporting ? (
          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
        ) : (
          <Download className="h-4 w-4 mr-2" />
        )}
        {isExporting ? 'Exporting...' : 'Export CSV'}
      </Button>
    </div>
  );

  return (
    <SectionCard
      title="Usage History"
      icon={History}
      iconColor="indigo"
      description="View all contacts you've unlocked"
      action={headerAction}
    >
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by name or agency..."
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Date Range Picker */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  'justify-start text-left font-normal min-w-[240px]',
                  !dateRange && 'text-muted-foreground'
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateRange?.from ? (
                  dateRange.to ? (
                    <>
                      {format(dateRange.from, 'MMM dd, yyyy')} -{' '}
                      {format(dateRange.to, 'MMM dd, yyyy')}
                    </>
                  ) : (
                    format(dateRange.from, 'MMM dd, yyyy')
                  )
                ) : (
                  'Pick a date range'
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="range"
                selected={dateRange}
                onSelect={setDateRange}
                numberOfMonths={2}
                initialFocus
              />
            </PopoverContent>
          </Popover>

          {/* Clear Filters */}
          {hasFilters && (
            <Button variant="ghost" size="icon" onClick={clearFilters}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Table */}
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Contact</TableHead>
                <TableHead>Agency</TableHead>
                <TableHead>Location</TableHead>
                <TableHead className="text-right">Unlocked At</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8">
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                  </TableCell>
                </TableRow>
              ) : !data || data.history.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-12">
                    <div className="flex flex-col items-center gap-2">
                      <History className="h-12 w-12 text-muted-foreground/50" />
                      <p className="text-sm text-muted-foreground">
                        {hasFilters
                          ? 'No unlocks found matching your filters'
                          : 'You haven\'t unlocked any contacts yet'}
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                data.history.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{item.contactName}</span>
                        <a
                          href={`mailto:${item.contactEmail}`}
                          className="text-xs text-primary hover:underline flex items-center gap-1 mt-0.5"
                        >
                          <Mail className="h-3 w-3" />
                          {item.contactEmail}
                        </a>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        <span className="text-sm">{item.agencyName}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        <span className="text-sm text-muted-foreground">
                          {item.agencyState}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right text-sm text-muted-foreground">
                      {format(new Date(item.unlockedAt), 'MMM dd, yyyy')}
                      <br />
                      <span className="text-xs">
                        {format(new Date(item.unlockedAt), 'h:mm a')}
                      </span>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Showing {(page - 1) * pageSize + 1} to{' '}
              {Math.min(page * pageSize, data.total)} of {data.total} unlocks
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
              >
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {page} of {data.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(page + 1)}
                disabled={page === data.totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        )}
    </SectionCard>
  );
}
