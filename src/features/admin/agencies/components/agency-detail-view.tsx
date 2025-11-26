'use client';

import { useAgencyDetails } from '../hooks/use-admin-agencies';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  MapPin,
  Globe,
  Users2,
  Mail,
  Phone,
  Briefcase,
  User,
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface AgencyDetailViewProps {
  agencyId: string;
}

export function AgencyDetailView({ agencyId }: AgencyDetailViewProps) {
  const { data: response, isLoading } = useAgencyDetails(agencyId);

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (!response || response.status !== 'SUCCESS') {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Failed to load agency details</p>
      </div>
    );
  }

  const { agency, contacts } = response.data || { agency: null, contacts: [] };
  
  if (!agency) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Agency not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <CardTitle className="text-2xl">{agency.name}</CardTitle>
              <CardDescription className="flex items-center gap-2 text-base">
                <MapPin className="h-4 w-4" />
                {agency.state}
                {agency.stateCode && ` (${agency.stateCode})`}
                {agency.county && ` • ${agency.county} County`}
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-sm">
              {agency.type}
            </Badge>
          </div>
        </CardHeader>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Basic Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <InfoRow icon={MapPin} label="State" value={agency.state} />
            {agency.stateCode && (
              <InfoRow icon={MapPin} label="State Code" value={agency.stateCode} />
            )}
            {agency.county && (
              <InfoRow icon={MapPin} label="County" value={agency.county} />
            )}
            <InfoRow icon={Users2} label="Type" value={agency.type} />
          </CardContent>
        </Card>

        {/* Contact & Demographics */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Users2 className="h-5 w-5" />
              Contact & Demographics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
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
          </CardContent>
        </Card>
      </div>

      {/* Contacts Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Users2 className="h-5 w-5" />
            Contacts ({contacts.length})
          </CardTitle>
          <CardDescription>
            All contacts associated with this agency
          </CardDescription>
        </CardHeader>
        <CardContent>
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
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Metadata */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Created: {new Date(agency.createdAt).toLocaleDateString()}</span>
            <span>Last Updated: {new Date(agency.updatedAt).toLocaleDateString()}</span>
          </div>
        </CardContent>
      </Card>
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
      <Card>
        <CardHeader>
          <Skeleton className="h-8 w-[400px]" />
          <Skeleton className="h-5 w-[300px] mt-2" />
        </CardHeader>
      </Card>
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-[200px]" />
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-[200px]" />
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
