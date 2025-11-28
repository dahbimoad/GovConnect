'use client';

import { useAgencyDetails } from '../hooks/use-admin-agencies';
import { SectionCard } from '@/components/ui/section-card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { updateAgency, deleteAgency, type UpdateAgencyInput } from '../actions/update-delete-agency';
import {
  MapPin,
  Globe,
  Users2,
  Mail,
  Phone,
  Briefcase,
  User,
  Building2,
  Save,
  X,
  Trash2,
  Edit,
  AlertTriangle,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import Link from 'next/link';

interface AgencyDetailViewProps {
  agencyId: string;
}

export function AgencyDetailView({ agencyId }: AgencyDetailViewProps) {
  const { data: response, isLoading } = useAgencyDetails(agencyId);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const queryClient = useQueryClient();
  const router = useRouter();
  
  const [formData, setFormData] = useState<UpdateAgencyInput>({
    name: '',
    state: '',
    stateCode: null,
    type: '',
    population: null,
    county: null,
    website: null,
  });

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (!response || response.status !== 'SUCCESS' || !response.data?.agency) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4">
        <Building2 className="h-12 w-12 text-muted-foreground" />
        <div className="text-center space-y-2">
          <h3 className="text-lg font-semibold">Agency not found</h3>
        </div>
        <Button onClick={() => router.push('/admin/agencies')} variant="outline" className="gap-2">
          <Building2 className="h-4 w-4" />
          Back to Agencies
        </Button>
      </div>
    );
  }

  const { agency, contacts } = response.data;

  // Initialize form data when agency loads
  if (formData.name === '' && agency) {
    setFormData({
      name: agency.name,
      state: agency.state,
      stateCode: agency.stateCode,
      type: agency.type,
      population: agency.population,
      county: agency.county,
      website: agency.website,
    });
  }

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const result = await updateAgency(agencyId, formData);
      
      if (result.status === 'ERROR') {
        toast.error(result.message);
        return;
      }

      await queryClient.invalidateQueries({ queryKey: ['agency-details', agencyId] });
      await queryClient.invalidateQueries({ queryKey: ['admin-agencies'] });
      
      toast.success('Agency updated successfully');
      setIsEditing(false);
    } catch (error) {
      toast.error('Failed to update agency');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const result = await deleteAgency(agencyId);
      
      if (result.status === 'ERROR') {
        toast.error(result.message);
        return;
      }

      toast.success(result.data?.message || 'Agency deleted successfully');
      router.push('/admin/agencies');
    } catch (error) {
      toast.error('Failed to delete agency');
      setIsDeleting(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: agency.name,
      state: agency.state,
      stateCode: agency.stateCode,
      type: agency.type,
      population: agency.population,
      county: agency.county,
      website: agency.website,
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
              Edit Agency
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
        title="Agency Information"
        icon={Building2}
        iconColor="blue"
        description="Basic agency details"
        action={
          <Badge variant="outline" className="text-sm">
            {isEditing ? formData.type : agency.type}
          </Badge>
        }
      >
        {isEditing ? (
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Agency Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter agency name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Type *</Label>
                <Input
                  id="type"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  placeholder="City, County, etc."
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <InfoRow icon={Building2} label="Agency Name" value={agency.name} />
            <InfoRow icon={Users2} label="Type" value={agency.type} />
          </div>
        )}
      </SectionCard>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Basic Information */}
        <SectionCard
          title="Location Information"
          icon={MapPin}
          iconColor="purple"
          description="State, county, and regional details"
        >
          {isEditing ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="state">State *</Label>
                <Input
                  id="state"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  placeholder="California"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="stateCode">State Code</Label>
                <Input
                  id="stateCode"
                  value={formData.stateCode || ''}
                  onChange={(e) => setFormData({ ...formData, stateCode: e.target.value || null })}
                  placeholder="CA"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="county">County</Label>
                <Input
                  id="county"
                  value={formData.county || ''}
                  onChange={(e) => setFormData({ ...formData, county: e.target.value || null })}
                  placeholder="Los Angeles"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <InfoRow icon={MapPin} label="State" value={agency.state} />
              {agency.stateCode && (
                <InfoRow icon={MapPin} label="State Code" value={agency.stateCode} />
              )}
              {agency.county && (
                <InfoRow icon={MapPin} label="County" value={agency.county} />
              )}
            </div>
          )}
        </SectionCard>

        {/* Contact & Demographics */}
        <SectionCard
          title="Additional Details"
          icon={Users2}
          iconColor="green"
          description="Website and population information"
        >
          {isEditing ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="website">Website</Label>
                <Input
                  id="website"
                  type="url"
                  value={formData.website || ''}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value || null })}
                  placeholder="https://example.gov"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="population">Population</Label>
                <Input
                  id="population"
                  type="number"
                  value={formData.population || ''}
                  onChange={(e) => setFormData({ ...formData, population: e.target.value ? parseInt(e.target.value) : null })}
                  placeholder="1000000"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {agency.website && (
                <InfoRow
                  icon={Globe}
                  label="Website"
                  value={agency.website}
                  isLink
                />
              )}
              {agency.population !== null && (
                <InfoRow
                  icon={Users2}
                  label="Population"
                  value={agency.population.toLocaleString()}
                />
              )}
              {!agency.website && agency.population === null && (
                <p className="text-sm text-muted-foreground">No additional information available</p>
              )}
            </div>
          )}
        </SectionCard>
      </div>

      {/* Contacts Section */}
      <SectionCard
        title="Agency Contacts"
        icon={Users2}
        iconColor="amber"
        description={`${contacts.length} contact${contacts.length !== 1 ? 's' : ''} associated with this agency`}
      >
        {contacts.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No contacts found for this agency
          </div>
        ) : (
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[200px]">Name</TableHead>
                  <TableHead className="min-w-[180px]">Title & Department</TableHead>
                  <TableHead>Contact Information</TableHead>
                  <TableHead className="w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {contacts.map((contact: { id: string; firstName: string; lastName: string; email: string; phone: string | null; title: string | null; department: string | null }) => (
                  <TableRow key={contact.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        <span className="font-medium">
                          {contact.firstName} {contact.lastName}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-0.5">
                        {contact.title && (
                          <div className="flex items-center gap-1.5">
                            <Briefcase className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                            <span className="text-sm">{contact.title}</span>
                          </div>
                        )}
                        {contact.department && (
                          <span className="text-xs text-muted-foreground pl-5">
                            {contact.department}
                          </span>
                        )}
                        {!contact.title && !contact.department && (
                          <span className="text-sm text-muted-foreground">—</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <a
                          href={`mailto:${contact.email}`}
                          className="text-sm text-primary hover:underline flex items-center gap-1.5 break-all"
                        >
                          <Mail className="h-3.5 w-3.5 flex-shrink-0" />
                          <span className="truncate max-w-[300px]">{contact.email}</span>
                        </a>
                        {contact.phone && (
                          <div className="flex items-center gap-1.5">
                            <Phone className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                            <span className="text-xs text-muted-foreground">
                              {contact.phone}
                            </span>
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Link href={`/admin/contacts/${contact.id}`}>
                        <Button variant="ghost" size="sm" className="h-8 w-full">
                          View
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </SectionCard>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Delete Agency
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3 pt-2">
                <p>
                  Are you sure you want to delete <strong>{agency.name}</strong>?
                </p>
                <div className="rounded-lg border bg-muted/50 p-3 space-y-2">
                  <p className="text-sm font-medium text-destructive">This action cannot be undone!</p>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li>• All agency data will be permanently deleted</li>
                    <li>• {contacts.length} associated contact{contacts.length !== 1 ? 's' : ''} will be deleted</li>
                    <li>• All user unlocks for these contacts will be removed</li>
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
              {isDeleting ? 'Deleting...' : 'Delete Agency'}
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
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  isLink?: boolean;
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground mb-1">{label}</p>
        {isLink ? (
          <a
            href={value.startsWith('http') ? value : `https://${value}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-primary hover:underline break-all"
          >
            {value}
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
      {/* Action Buttons Skeleton */}
      <div className="flex justify-end gap-3">
        <Skeleton className="h-10 w-[130px]" />
        <Skeleton className="h-10 w-[100px]" />
      </div>
      
      {/* Header Skeleton */}
      <Skeleton className="h-[200px] w-full rounded-xl" />
      
      {/* Two Column Grid Skeleton */}
      <div className="grid gap-6 md:grid-cols-2">
        <Skeleton className="h-[300px] w-full rounded-xl" />
        <Skeleton className="h-[300px] w-full rounded-xl" />
      </div>
      
      {/* Contacts Section Skeleton */}
      <Skeleton className="h-[400px] w-full rounded-xl" />
      
      {/* Metadata Skeleton */}
      <Skeleton className="h-[120px] w-full rounded-xl" />
    </div>
  );
}
