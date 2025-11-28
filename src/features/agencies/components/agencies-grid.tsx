'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Building2, Users2, MapPin, Globe, ChevronRight, Filter } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAgencies } from '../hooks/use-agencies';
import { useAgencyFilters } from '../hooks/use-agency-filters';

export function AgenciesGrid() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [stateFilter, setStateFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [showFilters, setShowFilters] = useState(false);

  const pageSize = 12;

  const { data: response, isLoading } = useAgencies({
    page,
    pageSize,
    search: search || undefined,
    state: stateFilter !== 'ALL' ? stateFilter : undefined,
    type: typeFilter !== 'ALL' ? typeFilter : undefined,
  });

  const { data: filtersResponse } = useAgencyFilters();
  const filters = filtersResponse?.status === 'SUCCESS' ? filtersResponse.data : null;

  const data = response?.status === 'SUCCESS' ? response.data : null;

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleAgencyClick = (agencyId: string) => {
    router.push(`/agencies/${agencyId}`);
  };

  return (
    <div className="space-y-6">
      {/* Search & Filters */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" aria-hidden="true" />
            <Input
              placeholder="Search by name, state, county, type..."
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-10 h-12 text-base"
              aria-label="Search agencies by name, state, county, or type"
              role="searchbox"
              type="search"
            />
          </div>
          <Button
            variant="outline"
            size="lg"
            onClick={() => setShowFilters(!showFilters)}
            className="sm:w-auto"
          >
            <Filter className="h-4 w-4 mr-2" />
            Filters
            {(stateFilter !== 'ALL' || typeFilter !== 'ALL') && (
              <Badge variant="secondary" className="ml-2">
                {(stateFilter !== 'ALL' ? 1 : 0) + (typeFilter !== 'ALL' ? 1 : 0)}
              </Badge>
            )}
          </Button>
        </div>

        {showFilters && (
          <div className="flex flex-col sm:flex-row gap-3 p-4 border rounded-lg bg-muted/30 animate-in slide-in-from-top-2">
            <Select value={stateFilter} onValueChange={(value) => { setStateFilter(value); setPage(1); }}>
              <SelectTrigger className="sm:w-[200px]" aria-label="Filter by state">
                <SelectValue placeholder="State" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All States</SelectItem>
                {filters?.states.map((state) => (
                  <SelectItem key={state} value={state}>
                    {state}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={(value) => { setTypeFilter(value); setPage(1); }}>
              <SelectTrigger className="sm:w-[200px]" aria-label="Filter by agency type">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Types</SelectItem>
                {filters?.types.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {(stateFilter !== 'ALL' || typeFilter !== 'ALL') && (
              <Button
                variant="ghost"
                onClick={() => {
                  setStateFilter('ALL');
                  setTypeFilter('ALL');
                  setPage(1);
                }}
              >
                Clear Filters
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Results Count */}
      {data && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Found <span className="font-semibold text-foreground">{data.total}</span> {data.total === 1 ? 'agency' : 'agencies'}
          </p>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <CardHeader className="space-y-3">
                <div className="h-6 bg-muted animate-pulse rounded" />
                <div className="h-4 bg-muted animate-pulse rounded w-2/3" />
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="h-4 bg-muted animate-pulse rounded" />
                <div className="h-4 bg-muted animate-pulse rounded w-1/2" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && (!data || data.agencies.length === 0) && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="rounded-full bg-muted p-6 mb-4">
              <Building2 className="h-12 w-12 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No agencies found</h3>
            <p className="text-sm text-muted-foreground text-center max-w-sm">
              {search || stateFilter !== 'ALL' || typeFilter !== 'ALL'
                ? 'Try adjusting your search or filters'
                : 'No agencies available at the moment'}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Agencies Grid */}
      {!isLoading && data && data.agencies.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.agencies.map((agency) => (
            <Card
              key={agency.id}
              className="group cursor-pointer transition-all hover:shadow-lg hover:border-primary/50 hover:-translate-y-1"
              onClick={() => handleAgencyClick(agency.id)}
            >
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg line-clamp-2 group-hover:text-primary transition-colors">
                      {agency.name}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-1.5 mt-2">
                      <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
                      <span className="truncate">
                        {agency.state}
                        {agency.county && ` • ${agency.county}`}
                      </span>
                    </CardDescription>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all flex-shrink-0" />
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="font-normal">
                    {agency.type}
                  </Badge>
                  {agency.stateCode && (
                    <Badge variant="secondary" className="font-mono text-xs">
                      {agency.stateCode}
                    </Badge>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Users2 className="h-4 w-4" />
                    <span className="font-medium">{agency._count?.contacts || 0}</span>
                    <span>contacts</span>
                  </div>
                  {agency.population && (
                    <div className="text-xs text-muted-foreground">
                      Pop: {agency.population.toLocaleString()}
                    </div>
                  )}
                </div>

                {agency.website && (
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground truncate pt-1">
                    <Globe className="h-3.5 w-3.5 flex-shrink-0" />
                    <span className="truncate">{agency.website.replace(/^https?:\/\//, '')}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <Button
            variant="outline"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Previous
          </Button>
          <div className="flex items-center gap-2 px-4">
            <span className="text-sm font-medium">Page {page}</span>
            <span className="text-sm text-muted-foreground">of {data.totalPages}</span>
          </div>
          <Button
            variant="outline"
            onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
            disabled={page === data.totalPages}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}

