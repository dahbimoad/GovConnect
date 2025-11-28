'use client';

import { useAgencyById } from '../hooks/use-agencies';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import {
  MapPin,
  Globe,
  Users2,
  Mail,
  User,
  Briefcase,
  Building2,
  ExternalLink,
  Search,
  Lock,
  Unlock,
} from 'lucide-react';
import { useCanUnlock, useUnlockContact } from '@/features/usage/hooks/use-usage';
import { UpgradeModal } from '@/components/upgrade-modal';
import { upgradeUserTier } from '@/features/usage/actions/usage';
import { useDbUser } from '@/hooks/use-db-user';
import { TIER_LIMITS } from '@/lib/config/env';
import { UserTier } from '@/lib/types/user.type';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

interface AgencyDetailModernProps {
  agencyId: string;
}

export function AgencyDetailModern({ agencyId }: AgencyDetailModernProps) {
  const [searchContact, setSearchContact] = useState('');
  const [page, setPage] = useState(1);
  const [unlockingContactId, setUnlockingContactId] = useState<string | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  
  const queryClient = useQueryClient();
  const { data: user } = useDbUser();
  
  const pageSize = 12;
  
  const { data: response, isLoading } = useAgencyById({
    agencyId,
    page,
    pageSize,
    search: searchContact || undefined,
  });
  
  const { data: canUnlockResponse } = useCanUnlock();
  const unlockMutation = useUnlockContact();

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="rounded-xl border p-8 space-y-6 animate-pulse">
          <div className="space-y-3">
            <div className="h-10 w-[400px] bg-muted rounded" />
            <div className="h-5 w-[300px] bg-muted rounded" />
          </div>
          <div className="grid grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-24 bg-muted rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!response || response.status !== 'SUCCESS' || !response.data?.agency) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4">
        <Building2 className="h-12 w-12 text-muted-foreground" />
        <div className="text-center space-y-2">
          <h3 className="text-lg font-semibold">Agency not found</h3>
        </div>
        <Button onClick={() => window.location.href = '/agencies'} variant="outline" className="gap-2">
          <Building2 className="h-4 w-4" />
          Back to Agencies
        </Button>
      </div>
    );
  }

  const { agency, contacts, pagination } = response.data;

  const canUnlock = canUnlockResponse?.status === 'SUCCESS' && canUnlockResponse.data ? canUnlockResponse.data.canUnlock : false;

  const handleSearchChange = (value: string) => {
    setSearchContact(value);
    setPage(1); // Reset to first page on search
  };

  const handleUnlock = async (contactId: string) => {
    // Check if user can unlock
    if (!canUnlock) {
      setShowUpgradeModal(true);
      return;
    }

    setUnlockingContactId(contactId);
    try {
      await unlockMutation.mutateAsync(contactId);
      toast.success('Contact unlocked successfully!');
    } catch (error) {
      // Check if it's a limit error
      if (error instanceof Error && error.message.includes('Daily limit reached')) {
        setShowUpgradeModal(true);
      } else {
        toast.error('Failed to unlock contact. Please try again.');
      }
    } finally {
      setUnlockingContactId(null);
    }
  };

  const handleUpgrade = async (tier: UserTier) => {
    try {
      const result = await upgradeUserTier(tier);
      
      if (result.status === 'ERROR') {
        throw new Error(result.message);
      }

      // Refresh user data and usage
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['db-user'] }),
        queryClient.invalidateQueries({ queryKey: ['daily-usage'] }),
        queryClient.invalidateQueries({ queryKey: ['can-unlock'] }),
      ]);

      toast.success(`Successfully upgraded to ${tier}!`);
      setShowUpgradeModal(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to upgrade');
      throw error;
    }
  };

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-xl border bg-gradient-to-br from-primary/5 via-background to-background p-8">
        <div className="relative z-10">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-primary/10 p-3">
                  <Building2 className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">{agency.name}</h1>
                  <div className="flex items-center gap-2 mt-1 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>
                      {agency.state}
                      {agency.stateCode && ` (${agency.stateCode})`}
                      {agency.county && ` • ${agency.county} County`}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <Badge variant="outline" className="text-sm px-3 py-1">
              {agency.type}
            </Badge>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
            <div className="flex items-center gap-3 p-4 rounded-lg bg-background/50 border">
              <Users2 className="h-5 w-5 text-primary" />
              <div>
                <p className="text-2xl font-bold">{pagination.total}</p>
                <p className="text-xs text-muted-foreground">Contacts</p>
              </div>
            </div>
            {agency.population && (
              <div className="flex items-center gap-3 p-4 rounded-lg bg-background/50 border">
                <MapPin className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-2xl font-bold">{agency.population.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">Population</p>
                </div>
              </div>
            )}
            {agency.website && (
              <div className="flex items-center gap-3 p-4 rounded-lg bg-background/50 border">
                <Globe className="h-5 w-5 text-primary" />
                <div className="flex-1 min-w-0">
                  <a
                    href={agency.website.startsWith('http') ? agency.website : `https://${agency.website}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium text-primary hover:underline flex items-center gap-1 truncate"
                  >
                    <span className="truncate">Visit Website</span>
                    <ExternalLink className="h-3 w-3 flex-shrink-0" />
                  </a>
                  <p className="text-xs text-muted-foreground truncate">{agency.website.replace(/^https?:\/\//, '')}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Contacts Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Contacts</h2>
            <p className="text-sm text-muted-foreground">
              Connect with {pagination.total} {pagination.total === 1 ? 'person' : 'people'} at this agency
            </p>
          </div>
        </div>

        {/* Search Contacts */}
        {pagination.total > 0 && (
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search contacts by name, title, email, or department..."
              value={searchContact}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-9"
            />
          </div>
        )}

        {/* Contacts Grid */}
        {contacts.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <User className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-sm text-muted-foreground">
                {searchContact ? 'No contacts match your search' : 'No contacts available'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {contacts.map((contact: typeof contacts[0]) => (
              <Card
                key={contact.id}
                className="group hover:shadow-md transition-all hover:border-primary/30"
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className="rounded-full bg-primary/10 p-2.5 flex-shrink-0">
                        <User className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-lg">
                          {contact.firstName} {contact.lastName}
                        </CardTitle>
                        {contact.title && (
                          <CardDescription className="flex items-center gap-1.5 mt-1">
                            <Briefcase className="h-3.5 w-3.5 flex-shrink-0" />
                            <span className="truncate">{contact.title}</span>
                          </CardDescription>
                        )}
                        {contact.department && (
                          <p className="text-xs text-muted-foreground mt-1 truncate">
                            {contact.department}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {/* Email */}
                  <div className="flex items-start gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      {contact.isUnlocked ? (
                        <a
                          href={`mailto:${contact.email}`}
                          className="text-sm text-primary hover:underline break-all"
                        >
                          {contact.email}
                        </a>
                      ) : (
                        <div className="space-y-2">
                          <p className="text-sm text-muted-foreground font-mono">
                            {contact.email.split('@')[0].slice(0, 3)}***@{contact.email.split('@')[1]}
                          </p>
                          <Button
                            size="sm"
                            variant="outline"
                            className={`w-full gap-2 ${!canUnlock && unlockingContactId !== contact.id ? 'opacity-50 cursor-pointer' : ''}`}
                            onClick={() => handleUnlock(contact.id)}
                            disabled={unlockingContactId === contact.id}
                          >
                            {unlockingContactId === contact.id ? (
                              <>
                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                                Unlocking...
                              </>
                            ) : (
                              <>
                                <Unlock className="h-4 w-4" />
                                Unlock Contact
                              </>
                            )}
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Phone (if unlocked) */}
                  {contact.isUnlocked && contact.phone && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground pt-2 border-t">
                      <span className="font-medium">Phone:</span>
                      <span>{contact.phone}</span>
                    </div>
                  )}

                  {/* Locked indicator */}
                  {!contact.isUnlocked && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2 border-t">
                      <Lock className="h-3 w-3" />
                      <span>Contact details locked</span>
                    </div>
                  )}
                </CardContent>
              </Card>
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-6">
                <Button
                  variant="outline"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1 || isLoading}
                >
                  Previous
                </Button>
                <div className="flex items-center gap-2 px-4">
                  <span className="text-sm font-medium">Page {page}</span>
                  <span className="text-sm text-muted-foreground">of {pagination.totalPages}</span>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  disabled={page === pagination.totalPages || isLoading}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Upgrade Modal */}
      {user && (
        <UpgradeModal
          isOpen={showUpgradeModal}
          onClose={() => setShowUpgradeModal(false)}
          currentTier={user.tier}
          onUpgrade={handleUpgrade}
          tierLimits={TIER_LIMITS}
        />
      )}
    </div>
  );
}

