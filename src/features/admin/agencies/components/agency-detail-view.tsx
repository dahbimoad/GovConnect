'use client';

import { useAgencyDetails } from '../hooks/use-admin-agencies';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import {
  Building2,
  MapPin,
  Phone,
  Globe,
  Users2,
  GraduationCap,
  School,
  TrendingUp,
  Mail,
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

  const { agency, contacts } = response.data;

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
            <div className="flex gap-2">
              <Badge variant="outline" className="text-sm">
                {agency.type}
              </Badge>
              {agency.status && (
                <Badge
                  variant={agency.status === 'Active' ? 'default' : 'secondary'}
                  className="text-sm"
                >
                  {agency.status}
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Phone className="h-5 w-5" />
              Contact Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {agency.phone && (
              <InfoRow icon={Phone} label="Phone" value={agency.phone} />
            )}
            {agency.website && (
              <InfoRow
                icon={Globe}
                label="Website"
                value={agency.website}
                isLink
              />
            )}
            {agency.domainName && (
              <InfoRow icon={Globe} label="Domain" value={agency.domainName} />
            )}
            {agency.mailingAddress && (
              <InfoRow
                icon={MapPin}
                label="Mailing Address"
                value={agency.mailingAddress}
              />
            )}
            {agency.physicalAddress && (
              <InfoRow
                icon={MapPin}
                label="Physical Address"
                value={agency.physicalAddress}
              />
            )}
          </CardContent>
        </Card>

        {/* Demographics */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Users2 className="h-5 w-5" />
              Demographics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {agency.population !== null && (
              <InfoRow
                icon={Users2}
                label="Population"
                value={agency.population.toLocaleString()}
              />
            )}
            {agency.locale && (
              <InfoRow icon={MapPin} label="Locale" value={agency.locale} />
            )}
            {agency.csaCbsa && (
              <InfoRow icon={TrendingUp} label="CSA/CBSA" value={agency.csaCbsa} />
            )}
            {agency.supervisoryUnion && (
              <InfoRow
                icon={Building2}
                label="Supervisory Union"
                value={agency.supervisoryUnion}
              />
            )}
          </CardContent>
        </Card>

        {/* Education Statistics */}
        {(agency.totalSchools !== null ||
          agency.totalStudents !== null ||
          agency.gradeSpan ||
          agency.studentTeacherRatio !== null) && (
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <GraduationCap className="h-5 w-5" />
                Education Statistics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {agency.totalSchools !== null && (
                  <StatCard
                    icon={School}
                    label="Total Schools"
                    value={agency.totalSchools.toLocaleString()}
                  />
                )}
                {agency.totalStudents !== null && (
                  <StatCard
                    icon={Users2}
                    label="Total Students"
                    value={agency.totalStudents.toLocaleString()}
                  />
                )}
                {agency.gradeSpan && (
                  <StatCard
                    icon={GraduationCap}
                    label="Grade Span"
                    value={agency.gradeSpan}
                  />
                )}
                {agency.studentTeacherRatio !== null && (
                  <StatCard
                    icon={TrendingUp}
                    label="Student/Teacher Ratio"
                    value={`${agency.studentTeacherRatio.toFixed(1)}:1`}
                  />
                )}
              </div>
            </CardContent>
          </Card>
        )}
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
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {contacts.map((contact) => (
                    <TableRow key={contact.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">
                            {contact.firstName} {contact.lastName}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {contact.title && (
                            <>
                              <Briefcase className="h-4 w-4 text-muted-foreground" />
                              <span className="text-sm">{contact.title}</span>
                            </>
                          )}
                          {!contact.title && (
                            <span className="text-sm text-muted-foreground">—</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-muted-foreground">
                          {contact.department || '—'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <a
                          href={`mailto:${contact.email}`}
                          className="text-sm text-primary hover:underline flex items-center gap-1.5"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          {contact.email}
                        </a>
                      </TableCell>
                      <TableCell>
                        {contact.phone ? (
                          <a
                            href={`tel:${contact.phone}`}
                            className="text-sm text-primary hover:underline flex items-center gap-1.5"
                          >
                            <Phone className="h-3.5 w-3.5" />
                            {contact.phone}
                          </a>
                        ) : (
                          <span className="text-sm text-muted-foreground">—</span>
                        )}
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

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 p-4 border rounded-lg bg-muted/30">
      <div className="p-2 rounded-md bg-primary/10">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-lg font-semibold">{value}</p>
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
          <Skeleton className="h-5 w-[300px]" />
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

