'use client';

import { useContactDetails } from '../hooks/use-admin-contacts';
import { SectionCard } from '@/components/ui/section-card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useState, useEffect, useMemo } from 'react';
import { getAgenciesForSelect } from '@/features/admin/agencies/actions/admin-agencies';
import type { AgencySelectItem } from '@/features/admin/agencies/types/agency-admin.types';
import { PAGINATION } from '@/lib/constants/query';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { EMAIL_TYPES, getEmailTypeDetails } from '@/lib/constants/email-types';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { updateContact, deleteContact } from '../actions/update-delete-contact';
import type { UpdateContactInput } from '../types/contact-admin.types';
import Link from 'next/link';
import {
  User,
  Mail,
  Briefcase,
  Building2,
  MapPin,
  Globe,
  Phone,
  Save,
  X,
  Trash2,
  Edit,
  AlertTriangle,
  ExternalLink,
} from 'lucide-react';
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

interface ContactDetailViewProps {
  contactId: string;
}

export function ContactDetailView({ contactId }: ContactDetailViewProps) {
  const { data: response, isLoading } = useContactDetails(contactId);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [agencies, setAgencies] = useState<AgencySelectItem[]>([]);
  const [isLoadingAgencies, setIsLoadingAgencies] = useState(false);
  const [agencyComboboxOpen, setAgencyComboboxOpen] = useState(false);
  const [agencySearch, setAgencySearch] = useState('');
  const [agencyPage, setAgencyPage] = useState(1);
  const [hasMoreAgencies, setHasMoreAgencies] = useState(true);
  const [totalAgencies, setTotalAgencies] = useState(0);
  const queryClient = useQueryClient();
  const router = useRouter();
  
  const [formData, setFormData] = useState<UpdateContactInput>({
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

  // Get contact data
  const contact = response?.status === 'SUCCESS' ? response.data?.contact : null;

  // Initialize form data when contact loads
  useEffect(() => {
    if (contact && formData.firstName === '') {
      setFormData({
        firstName: contact.firstName,
        lastName: contact.lastName,
        email: contact.email,
        phone: contact.phone,
        title: contact.title,
        department: contact.department,
        emailType: contact.emailType,
        contactFormUrl: contact.contactFormUrl,
        firmId: contact.firmId,
        agencyId: contact.agency.id,
      });
    }
  }, [contact, formData.firstName]);

  // Fetch agencies with search and pagination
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
    
    // Reset search when closing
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

  // Get the selected agency details
  const selectedAgency = useMemo(() => {
    return agencies.find(agency => agency.id === formData.agencyId);
  }, [agencies, formData.agencyId]);

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (!contact) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4">
        <User className="h-12 w-12 text-muted-foreground" />
        <div className="text-center space-y-2">
          <h3 className="text-lg font-semibold">Contact not found</h3>
        </div>
        <Button onClick={() => router.push('/admin/contacts')} variant="outline" className="gap-2">
          <User className="h-4 w-4" />
          Back to Contacts
        </Button>
      </div>
    );
  }

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const result = await updateContact(contactId, formData);
      
      if (result.status === 'ERROR') {
        toast.error(result.message);
        return;
      }

      await queryClient.invalidateQueries({ queryKey: ['contact-details', contactId] });
      await queryClient.invalidateQueries({ queryKey: ['admin-contacts'] });
      
      toast.success('Contact updated successfully');
      setIsEditing(false);
    } catch {
      toast.error('Failed to update contact');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const result = await deleteContact(contactId);
      
      if (result.status === 'ERROR') {
        toast.error(result.message);
        return;
      }

      toast.success(result.data?.message || 'Contact deleted successfully');
      router.push('/admin/contacts');
    } catch {
      toast.error('Failed to delete contact');
      setIsDeleting(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      firstName: contact.firstName,
      lastName: contact.lastName,
      email: contact.email,
      phone: contact.phone,
      title: contact.title,
      department: contact.department,
      emailType: contact.emailType,
      contactFormUrl: contact.contactFormUrl,
      firmId: contact.firmId,
      agencyId: contact.agency.id,
    });
    setIsEditing(false);
  };

  return (
    <div className="space-y-6">
      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-3">
        {!isEditing ? (
          <>
            <Button
              variant="outline"
              onClick={() => setIsEditing(true)}
              className="gap-2"
            >
              <Edit className="h-4 w-4" />
              Edit Contact
            </Button>
            <Button
              variant="destructive"
              onClick={() => setShowDeleteDialog(true)}
              className="gap-2"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="outline"
              onClick={handleCancel}
              disabled={isSaving}
              className="gap-2"
            >
              <X className="h-4 w-4" />
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={isSaving}
              className="gap-2"
            >
              <Save className="h-4 w-4" />
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
          </>
        )}
      </div>

      {/* Header Section */}
      <SectionCard
        title="Contact Details"
        icon={User}
        iconColor="blue"
        description="Personal information and role"
        action={
          contact.emailType && (
            <Badge variant="outline" className="text-sm capitalize">
              {contact.emailType} Email
            </Badge>
          )
        }
      >
        {isEditing ? (
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name *</Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  placeholder="John"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name *</Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  placeholder="Doe"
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
        ) : (
          <div className="space-y-4">
            <InfoRow icon={User} label="First Name" value={contact.firstName} />
            <InfoRow icon={User} label="Last Name" value={contact.lastName} />
            {contact.title && <InfoRow icon={Briefcase} label="Title" value={contact.title} />}
            {contact.department && <InfoRow icon={Building2} label="Department" value={contact.department} />}
          </div>
        )}
      </SectionCard>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Contact Information */}
        <SectionCard
          title="Contact Information"
          icon={Mail}
          iconColor="purple"
          description="Email, phone, and contact details"
        >
          {isEditing ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="john.doe@example.gov"
                />
              </div>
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
                    <SelectValue placeholder="Select email type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">
                      <span className="text-muted-foreground">None</span>
                    </SelectItem>
                    {EMAIL_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        <div className="flex flex-col">
                          <span className="font-medium">{type.label}</span>
                          <span className="text-xs text-muted-foreground">{type.description}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Classification of the email address type
                </p>
              </div>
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
          ) : (
            <div className="space-y-4">
              <InfoRow
                icon={Mail}
                label="Email"
                value={contact.email}
                isLink
                linkType="mailto"
              />
              {contact.phone && (
                <InfoRow icon={Phone} label="Phone" value={contact.phone} />
              )}
              {contact.emailType && (
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
                  <div className="flex-1">
                    <p className="text-xs text-muted-foreground mb-1">Email Type</p>
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{getEmailTypeDetails(contact.emailType)?.icon}</span>
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">{getEmailTypeDetails(contact.emailType)?.label}</span>
                        <span className="text-xs text-muted-foreground">{getEmailTypeDetails(contact.emailType)?.description}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {contact.contactFormUrl && (
                <InfoRow
                  icon={Globe}
                  label="Contact Form"
                  value={contact.contactFormUrl}
                  isLink
                  linkType="external"
                />
              )}
              {contact.firmId && (
                <InfoRow icon={Building2} label="Firm ID" value={contact.firmId} />
              )}
            </div>
          )}
        </SectionCard>

        {/* Agency Information */}
        <SectionCard
          title="Associated Agency"
          icon={Building2}
          iconColor="green"
          description="Organization details"
        >
          {isEditing ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="agencyId">Agency *</Label>
                <Popover open={agencyComboboxOpen} onOpenChange={setAgencyComboboxOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={agencyComboboxOpen}
                      className="w-full justify-between"
                      disabled={isLoadingAgencies}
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
                              {selectedAgency.county && ` • ${selectedAgency.county} County`}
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
                <p className="text-xs text-muted-foreground">
                  Search and select the agency this contact belongs to
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <p className="text-xs text-muted-foreground mb-2">Agency Name</p>
                <Link
                  href={`/admin/agencies/${contact.agency.id}`}
                  className="text-base font-medium text-primary hover:underline inline-flex items-center gap-2"
                >
                  {contact.agency.name}
                  <ExternalLink className="h-4 w-4" />
                </Link>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">
                  {contact.agency.state}
                  {contact.agency.stateCode && ` (${contact.agency.stateCode})`}
                  {contact.agency.county && ` • ${contact.agency.county} County`}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline">{contact.agency.type}</Badge>
              </div>
              <div className="pt-2">
                <Link href={`/admin/agencies/${contact.agency.id}`}>
                  <Button variant="outline" size="sm" className="w-full gap-2">
                    <Building2 className="h-4 w-4" />
                    View Agency Details
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </SectionCard>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Delete Contact
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3 pt-2">
                <p>
                  Are you sure you want to delete <strong>{contact.firstName} {contact.lastName}</strong>?
                </p>
                <div className="rounded-lg border bg-muted/50 p-3 space-y-2">
                  <p className="text-sm font-medium text-destructive">This action cannot be undone!</p>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li>• All contact data will be permanently deleted</li>
                    <li>• All user unlocks for this contact will be removed</li>
                    <li>• The associated agency will remain unchanged</li>
                  </ul>
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? 'Deleting...' : 'Delete Contact'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
  isLink = false,
  linkType = 'external',
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  isLink?: boolean;
  linkType?: 'mailto' | 'external';
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground mb-1">{label}</p>
        {isLink ? (
          <a
            href={linkType === 'mailto' ? `mailto:${value}` : value}
            target={linkType === 'external' ? '_blank' : undefined}
            rel={linkType === 'external' ? 'noopener noreferrer' : undefined}
            className="text-sm text-primary hover:underline break-all flex items-center gap-1.5"
          >
            {value}
            {linkType === 'external' && <ExternalLink className="h-3 w-3 flex-shrink-0" />}
          </a>
        ) : (
          <p className="text-sm break-words">{value}</p>
        )}
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex justify-end gap-3">
        <Skeleton className="h-10 w-[120px]" />
        <Skeleton className="h-10 w-[100px]" />
      </div>
      <Skeleton className="h-[200px] w-full" />
      <div className="grid gap-6 md:grid-cols-2">
        <Skeleton className="h-[400px] w-full" />
        <Skeleton className="h-[400px] w-full" />
      </div>
      <Skeleton className="h-[100px] w-full" />
    </div>
  );
}
