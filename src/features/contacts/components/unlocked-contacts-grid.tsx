'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  Mail,
  Phone,
  Briefcase,
  Building2,
  User,
  Clock,
  ArrowUpDown,
  ExternalLink,
  X,
  Sparkles,
} from 'lucide-react';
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
import { Skeleton } from '@/components/ui/skeleton';
import { useUnlockedContacts } from '../hooks/use-unlocked-contacts';
import { useAgencyFilters } from '../../agencies/hooks/use-agency-filters';
import { formatDistanceToNow } from 'date-fns';
import { AIEmailGenerator } from './ai-email-generator';

export function UnlockedContactsGrid() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [stateFilter, setStateFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'recent' | 'firstName' | 'lastName' | 'agency'>('recent');

  const pageSize = 12;

  const { data: response, isLoading } = useUnlockedContacts({
    page,
    pageSize,
    search: search || undefined,
    state: stateFilter !== 'ALL' ? stateFilter : undefined,
    type: typeFilter !== 'ALL' ? typeFilter : undefined,
    sortBy,
    sortOrder: sortBy === 'recent' ? 'desc' : 'asc',
  });

  const { data: filtersResponse } = useAgencyFilters();
  const filters = filtersResponse?.status === 'SUCCESS' ? filtersResponse.data : null;

  const data = response?.status === 'SUCCESS' ? response.data : null;

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleSortChange = (value: string) => {
    setSortBy(value as typeof sortBy);
    setPage(1);
  };

  const navigateToAgency = (agencyId: string) => {
    router.push(`/agencies/${agencyId}`);
  };

  const getSortLabel = (sort: string) => {
    switch (sort) {
      case 'recent':
        return 'Recently Unlocked';
      case 'firstName':
        return 'First Name (A-Z)';
      case 'lastName':
        return 'Last Name (A-Z)';
      case 'agency':
        return 'Agency Name';
      default:
        return 'Sort';
    }
  };

  return (
    <div className="space-y-6">
      {/* Search & Sort Controls */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" aria-hidden="true" />
            <Input
              placeholder="Search by name, email, title, agency..."
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-10 h-11"
              aria-label="Search unlocked contacts by name, email, title, or agency"
              role="searchbox"
              type="search"
            />
            {search && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                onClick={() => handleSearchChange('')}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
          <div className="flex gap-2">
            <Select value={stateFilter} onValueChange={(value) => { setStateFilter(value); setPage(1); }}>
              <SelectTrigger className="w-full sm:w-[140px] h-11" aria-label="Filter by state">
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
              <SelectTrigger className="w-full sm:w-[140px] h-11" aria-label="Filter by agency type">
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
            <Select value={sortBy} onValueChange={handleSortChange}>
              <SelectTrigger className="w-full sm:w-[200px] h-11">
                <ArrowUpDown className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recent">Recently Unlocked</SelectItem>
                <SelectItem value="firstName">First Name (A-Z)</SelectItem>
                <SelectItem value="lastName">Last Name (A-Z)</SelectItem>
                <SelectItem value="agency">Agency Name</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Results Count */}
        {data && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {data.total === 0 ? (
                'No unlocked contacts'
              ) : (
                <>
                  Showing <span className="font-semibold text-foreground">{data.total}</span>{' '}
                  unlocked {data.total === 1 ? 'contact' : 'contacts'}
                </>
              )}
            </p>
            <p className="text-xs text-muted-foreground hidden sm:block">
              Sorted by: {getSortLabel(sortBy)}
            </p>
          </div>
        )}
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <CardHeader className="space-y-3">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && (!data || data.contacts.length === 0) && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="rounded-full bg-muted p-6 mb-4">
              <User className="h-12 w-12 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No Unlocked Contacts Yet</h3>
            <p className="text-sm text-muted-foreground text-center max-w-sm mb-6">
              {search || stateFilter !== 'ALL' || typeFilter !== 'ALL'
                ? 'No contacts match your search or filters. Try adjusting them.'
                : 'Start unlocking contacts by browsing agencies and clicking the unlock button on contacts you need.'}
            </p>
            {!search && (
              <Button onClick={() => router.push('/agencies')}>
                <Building2 className="h-4 w-4 mr-2" />
                Browse Agencies
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Contacts Grid */}
      {!isLoading && data && data.contacts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.contacts.map((contact) => (
            <Card
              key={contact.id}
              className="group hover:shadow-lg transition-all hover:border-primary/50 overflow-hidden"
            >
              <CardHeader className="pb-3">
                <div className="flex items-start gap-3">
                  <div className="rounded-full bg-primary/10 p-2.5 flex-shrink-0">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg leading-tight">
                      {contact.firstName} {contact.lastName}
                    </CardTitle>
                    {contact.title && (
                      <CardDescription className="flex items-center gap-1.5 mt-1">
                        <Briefcase className="h-3.5 w-3.5 flex-shrink-0" />
                        <span className="truncate">{contact.title}</span>
                      </CardDescription>
                    )}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4 flex flex-col">
                {/* Contact Info Section */}
                <div className="space-y-4 flex-1">
                  {/* Department */}
                  {contact.department && (
                    <div className="text-sm text-muted-foreground">
                      <span className="font-medium">Department:</span> {contact.department}
                    </div>
                  )}

                  {/* Email */}
                  <div className="space-y-1">
                    <a
                      href={`mailto:${contact.email}`}
                      className="flex items-center gap-2 text-sm text-primary hover:underline group/email"
                    >
                      <Mail className="h-4 w-4 flex-shrink-0" />
                      <span className="truncate">{contact.email}</span>
                    </a>
                  </div>

                  {/* Phone */}
                  {contact.phone ? (
                    <div className="space-y-1">
                      <a
                        href={`tel:${contact.phone}`}
                        className="flex items-center gap-2 text-sm text-primary hover:underline group/phone"
                      >
                        <Phone className="h-4 w-4 flex-shrink-0" />
                        <span>{contact.phone}</span>
                      </a>
                    </div>
                  ) : (
                    <div className="h-6" />
                  )}
                </div>

                {/* Agency & Actions Section - Always at the bottom */}
                <div className="pt-3 border-t space-y-3 mt-auto">
                  {/* Agency */}
                  <button
                    onClick={() => navigateToAgency(contact.agency.id)}
                    className="w-full flex items-start gap-2 text-sm hover:bg-muted/50 p-2 rounded-md transition-colors text-left group/agency"
                  >
                    <Building2 className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0 group-hover/agency:text-primary transition-colors" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate group-hover/agency:text-primary transition-colors">
                        {contact.agency.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {contact.agency.state} • {contact.agency.type}
                      </p>
                    </div>
                    <ExternalLink className="h-3 w-3 text-muted-foreground opacity-0 group-hover/agency:opacity-100 transition-opacity flex-shrink-0 mt-1" />
                  </button>

                  {/* Unlock Timestamp */}
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    <span>Unlocked {formatDistanceToNow(contact.unlockedAt, { addSuffix: true })}</span>
                  </div>

                  {/* AI Email Generator */}
                  <AIEmailGenerator 
                    contact={{
                      firstName: contact.firstName,
                      lastName: contact.lastName,
                      title: contact.title,
                      department: contact.department,
                      email: contact.email,
                      agency: {
                        name: contact.agency.name,
                        state: contact.agency.state,
                        type: contact.agency.type,
                      }
                    }}
                    trigger={
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full group/ai hover:bg-primary/5 hover:text-primary hover:border-primary/50 transition-all"
                      >
                        <Sparkles className="h-4 w-4 mr-2 group-hover/ai:animate-pulse" />
                        Generate AI Email
                      </Button>
                    }
                  />
                </div>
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

