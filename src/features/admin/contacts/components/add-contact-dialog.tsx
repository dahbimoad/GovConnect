'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Plus, Loader2, Check, ChevronsUpDown, Building2, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { createContact } from '../actions/create-contact';
import { getAgenciesForSelect } from '@/features/admin/agencies/actions/admin-agencies';
import type { AgencySelectItem } from '@/features/admin/agencies/types/agency-admin.types';
import type { CreateContactInput } from '../types/contact-admin.types';
import { PAGINATION } from '@/lib/constants/query';
import { EMAIL_TYPES } from '@/lib/constants/email-types';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export function AddContactDialog() {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [agencies, setAgencies] = useState<AgencySelectItem[]>([]);
  const [isLoadingAgencies, setIsLoadingAgencies] = useState(false);
  const [agencyComboboxOpen, setAgencyComboboxOpen] = useState(false);
  const [agencySearch, setAgencySearch] = useState('');
  const [agencyPage, setAgencyPage] = useState(1);
  const [hasMoreAgencies, setHasMoreAgencies] = useState(true);
  const [totalAgencies, setTotalAgencies] = useState(0);
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState<CreateContactInput>({
    firstName: '',
    lastName: '',
    email: '',
    phone: null,
    title: null,
    department: null,
    emailType: null,
    contactFormUrl: null,
    firmId: null,
    agencyId: '',
  });

  // Fetch agencies
  const fetchAgencies = async (search: string, page: number, append = false) => {
    setIsLoadingAgencies(true);
    try {
      const response = await getAgenciesForSelect({ search, page, limit: PAGINATION.AGENCY_SELECT_LIMIT });
      
      if (response.status === 'SUCCESS' && response.data) {
        setAgencies(prev => append ? [...prev, ...response.data!.agencies] : response.data!.agencies);
        setHasMoreAgencies(response.data!.hasMore);
        setTotalAgencies(response.data!.total);
      } else {
        toast.error(response.message || 'Failed to load agencies');
      }
    } catch (error) {
      console.error('Failed to fetch agencies:', error);
      toast.error('Failed to load agencies');
    } finally {
      setIsLoadingAgencies(false);
    }
  };

  // Load initial agencies when opening combobox
  useEffect(() => {
    if (agencyComboboxOpen && agencies.length === 0) {
      fetchAgencies('', 1);
    }
    
    if (!agencyComboboxOpen && agencySearch) {
      setAgencySearch('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [agencyComboboxOpen]);

  // Search agencies with debounce
  useEffect(() => {
    if (!agencyComboboxOpen) return;
    
    const timer = setTimeout(() => {
      setAgencyPage(1);
      fetchAgencies(agencySearch, 1);
    }, 300);

    return () => clearTimeout(timer);
  }, [agencySearch, agencyComboboxOpen]);

  const selectedAgency = agencies.find(agency => agency.id === formData.agencyId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const result = await createContact(formData);

      if (result.status === 'ERROR') {
        toast.error(result.message);
        return;
      }

      toast.success(`Contact "${result.data!.contact.firstName} ${result.data!.contact.lastName}" created successfully`);
      
      // Reset form
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: null,
        title: null,
        department: null,
        emailType: null,
        contactFormUrl: null,
        firmId: null,
        agencyId: '',
      });
      setAgencies([]);
      
      // Invalidate queries
      await queryClient.invalidateQueries({ queryKey: ['admin-contacts'] });
      
      setOpen(false);
    } catch {
      toast.error('Failed to create contact');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Add Contact
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Contact</DialogTitle>
          <DialogDescription>
            Create a new contact in the system. All fields marked with * are required.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Basic Information</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name *</Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  placeholder="John"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name *</Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  placeholder="Doe"
                  required
                />
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={formData.title || ''}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value || null })}
                  placeholder="Director of Operations"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <Input
                  id="department"
                  value={formData.department || ''}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value || null })}
                  placeholder="Public Works"
                />
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Contact Information</h3>
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="john.doe@example.gov"
                required
              />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone || ''}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value || null })}
                  placeholder="(555) 123-4567"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="emailType">Email Type</Label>
                <Select
                  value={formData.emailType || 'none'}
                  onValueChange={(value) => setFormData({ ...formData, emailType: value === 'none' ? null : value })}
                >
                  <SelectTrigger id="emailType">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">
                      <span className="text-muted-foreground">None</span>
                    </SelectItem>
                    {EMAIL_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        <div className="flex items-center gap-2">
                          <span>{type.icon}</span>
                          <span>{type.label}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="contactFormUrl">Contact Form URL</Label>
                <Input
                  id="contactFormUrl"
                  type="url"
                  value={formData.contactFormUrl || ''}
                  onChange={(e) => setFormData({ ...formData, contactFormUrl: e.target.value || null })}
                  placeholder="https://example.gov/contact"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="firmId">Firm ID</Label>
                <Input
                  id="firmId"
                  value={formData.firmId || ''}
                  onChange={(e) => setFormData({ ...formData, firmId: e.target.value || null })}
                  placeholder="Optional identifier"
                />
              </div>
            </div>
          </div>

          {/* Agency Selection */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Agency *</h3>
            <Popover open={agencyComboboxOpen} onOpenChange={setAgencyComboboxOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={agencyComboboxOpen}
                  className="w-full justify-between"
                  disabled={isLoadingAgencies}
                  type="button"
                >
                  {isLoadingAgencies ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Loading agencies...
                    </>
                  ) : selectedAgency ? (
                    <div className="flex items-center gap-2 flex-1 text-left">
                      <Building2 className="h-4 w-4 text-muted-foreground" />
                      <div className="flex flex-col">
                        <span className="font-medium">{selectedAgency.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {selectedAgency.state}
                          {selectedAgency.stateCode && ` (${selectedAgency.stateCode})`}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <>
                      <span className="text-muted-foreground">Select an agency...</span>
                    </>
                  )}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[500px] p-0" align="start">
                <Command shouldFilter={false}>
                  <CommandInput 
                    placeholder="Search agencies..." 
                    className="h-9"
                    value={agencySearch}
                    onValueChange={setAgencySearch}
                  />
                  <CommandList>
                    <CommandEmpty>
                      {isLoadingAgencies ? 'Searching...' : 'No agency found.'}
                    </CommandEmpty>
                    <CommandGroup>
                      {agencies.map((agency) => (
                        <CommandItem
                          key={agency.id}
                          value={agency.id}
                          onSelect={() => {
                            setFormData({ ...formData, agencyId: agency.id });
                            setAgencyComboboxOpen(false);
                            setAgencySearch('');
                          }}
                          className="flex items-start gap-2 py-3"
                        >
                          <Check
                            className={cn(
                              "mt-1 h-4 w-4 shrink-0",
                              formData.agencyId === agency.id ? "opacity-100" : "opacity-0"
                            )}
                          />
                          <div className="flex flex-col gap-1 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{agency.name}</span>
                              <Badge variant="outline" className="text-xs">
                                {agency.type}
                              </Badge>
                            </div>
                            <div className="text-xs text-muted-foreground flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {agency.state}
                              {agency.stateCode && ` (${agency.stateCode})`}
                              {agency.county && ` • ${agency.county} County`}
                            </div>
                          </div>
                        </CommandItem>
                      ))}
                      {hasMoreAgencies && !isLoadingAgencies && (
                        <div className="p-2 text-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              const nextPage = agencyPage + 1;
                              setAgencyPage(nextPage);
                              fetchAgencies(agencySearch, nextPage, true);
                            }}
                            className="w-full text-xs"
                            type="button"
                          >
                            Load More ({agencies.length} of {totalAgencies})
                          </Button>
                        </div>
                      )}
                      {isLoadingAgencies && (
                        <div className="p-4 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Loading agencies...
                        </div>
                      )}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Contact
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
