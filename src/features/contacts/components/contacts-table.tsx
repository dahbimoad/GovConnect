'use client';

import { useState } from 'react';
import { Search, Users2, Mail, Phone, Lock, Unlock, AlertCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { UpgradeModal } from '@/components/upgrade-modal';
import { useContacts, useUnlockContact } from '../hooks/use-contacts';
import { obfuscateEmail, obfuscatePhone } from '../utils/contact-utils';
import { cn } from '@/lib/utils';
import { useDbUser } from '@/hooks/use-db-user';
import { upgradeUserTier } from '@/features/usage/actions/usage';
import { UserTier } from '@/lib/types/user.type';
import { TIER_LIMITS } from '@/lib/config/env';
import { useQueryClient } from '@tanstack/react-query';

export function ContactsTable() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [contactToUnlock, setContactToUnlock] = useState<string | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const queryClient = useQueryClient();
  const { data: user } = useDbUser();
  const pageSize = 10;

  const { data: response, isLoading, error } = useContacts({
    page,
    pageSize,
    search: search || undefined,
  });

  const unlockMutation = useUnlockContact();

  const data = response?.status === 'SUCCESS' ? response.data : null;

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleUnlock = (contactId: string) => {
    setContactToUnlock(contactId);
  };

  const confirmUnlock = () => {
    if (contactToUnlock) {
      unlockMutation.mutate(contactToUnlock, {
        onError: (error) => {
          // Show upgrade modal if limit reached
          if (error.message.includes('Daily limit reached')) {
            setShowUpgradeModal(true);
          }
        },
      });
      setContactToUnlock(null);
    }
  };

  const handleUpgrade = async (tier: UserTier) => {
    const result = await upgradeUserTier(tier);
    
    if (result.status === 'ERROR') {
      throw new Error(result.message);
    }

    // Refresh user data and contacts
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['db-user'] }),
      queryClient.invalidateQueries({ queryKey: ['contacts'] }),
      queryClient.invalidateQueries({ queryKey: ['usage'] }),
    ]);
  };

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input
          placeholder="Search by name, title, email, or department..."
          value={search}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="pl-10"
          aria-label="Search contacts by name, title, email, or department"
          role="searchbox"
          type="search"
        />
      </div>

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Agency</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7}>
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                </TableCell>
              </TableRow>
            ) : error ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-destructive">
                  Error loading contacts. Please try again.
                </TableCell>
              </TableRow>
            ) : !data || data.contacts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7}>
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <Users2 className="h-12 w-12 text-muted-foreground/50 mb-4" />
                    <h3 className="text-lg font-semibold text-foreground mb-2">No contacts found</h3>
                    <p className="text-sm text-muted-foreground max-w-sm">
                      Try adjusting your search criteria
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              data.contacts.map((contact) => (
                <TableRow
                  key={contact.id}
                  className={cn(
                    "hover:bg-muted/50 transition-colors",
                    !contact.isUnlocked && "bg-muted/20"
                  )}
                >
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium text-foreground">
                        {contact.firstName} {contact.lastName}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">
                      {contact.title || '—'}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">
                      {contact.department || '—'}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">{contact.agency.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {contact.agency.state} • {contact.agency.type}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {contact.isUnlocked ? (
                        <a
                          href={`mailto:${contact.email}`}
                          className="text-sm text-primary hover:underline flex items-center gap-1.5"
                        >
                          <Mail className="h-3 w-3" />
                          {contact.email}
                        </a>
                      ) : (
                        <span className="text-sm text-muted-foreground font-mono blur-[3px] select-none">
                          {obfuscateEmail(contact.email)}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {contact.phone ? (
                        contact.isUnlocked ? (
                          <a
                            href={`tel:${contact.phone}`}
                            className="text-sm text-primary hover:underline flex items-center gap-1.5"
                          >
                            <Phone className="h-3 w-3" />
                            {contact.phone}
                          </a>
                        ) : (
                          <span className="text-sm text-muted-foreground font-mono blur-[3px] select-none">
                            {obfuscatePhone(contact.phone)}
                          </span>
                        )
                      ) : (
                        <span className="text-sm text-muted-foreground">—</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    {contact.isUnlocked ? (
                      <Badge variant="outline" className="gap-1.5 bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20">
                        <Unlock className="h-3 w-3" />
                        Unlocked
                      </Badge>
                    ) : (
                      <Button
                        size="sm"
                        variant="default"
                        onClick={() => handleUnlock(contact.id)}
                        disabled={unlockMutation.isPending}
                        className="gap-1.5"
                      >
                        <Lock className="h-3 w-3" />
                        Unlock
                      </Button>
                    )}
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
          <div className="text-sm text-muted-foreground">
            Showing {((data.page - 1) * data.pageSize) + 1} to {Math.min(data.page * data.pageSize, data.total)} of {data.total} contacts
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              Previous
            </Button>
            <div className="flex items-center gap-1">
              <span className="text-sm font-medium">{data.page}</span>
              <span className="text-sm text-muted-foreground">/</span>
              <span className="text-sm text-muted-foreground">{data.totalPages}</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
              disabled={page === data.totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Unlock Confirmation Dialog */}
      <AlertDialog open={!!contactToUnlock} onOpenChange={() => setContactToUnlock(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-primary" />
              Unlock Contact?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will consume 1 unlock from your daily limit.
            </AlertDialogDescription>
            <div className="text-sm font-medium text-foreground pt-2">
                            Once unlocked, you&apos;ll have permanent access to this contact&apos;s full information.
            </div>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmUnlock}>
              Confirm Unlock
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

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
