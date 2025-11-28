'use client';

import { useContactDetails } from '../hooks/use-admin-contacts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import {
  User,
  Mail,
  Briefcase,
  Building2,
  MapPin,
  ExternalLink,
  Globe,
} from 'lucide-react';

interface ContactDetailViewProps {
  contactId: string;
}

export function ContactDetailView({ contactId }: ContactDetailViewProps) {
  const { data: response, isLoading } = useContactDetails(contactId);

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (!response || response.status !== 'SUCCESS') {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Failed to load contact details</p>
      </div>
    );
  }

  const { contact } = response.data || { contact: null };

  if (!contact) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Contact not found</p>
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
              <CardTitle className="text-2xl flex items-center gap-3">
                <User className="h-6 w-6 text-muted-foreground" />
                {contact.firstName} {contact.lastName}
              </CardTitle>
              {contact.title && (
                <CardDescription className="flex items-center gap-2 text-base">
                  <Briefcase className="h-4 w-4" />
                  {contact.title}
                  {contact.department && ` • ${contact.department}`}
                </CardDescription>
              )}
            </div>
            {contact.emailType && (
              <Badge variant="outline" className="text-sm capitalize">
                {contact.emailType} Email
              </Badge>
            )}
          </div>
        </CardHeader>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Contact Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <InfoRow
              icon={Mail}
              label="Email"
              value={contact.email}
              isLink
              linkType="mailto"
            />
            {contact.phone && (
              <InfoRow icon={User} label="Phone" value={contact.phone} />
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
          </CardContent>
        </Card>

        {/* Agency Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Agency
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Agency Name</p>
                <Link
                  href={`/admin/agencies/${contact.agency.id}`}
                  className="text-sm font-medium text-primary hover:underline"
                >
                  {contact.agency.name}
                </Link>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>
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
          </CardContent>
        </Card>
      </div>

      {/* Metadata */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Created: {new Date(contact.createdAt).toLocaleDateString()}</span>
            <span>Last Updated: {new Date(contact.updatedAt).toLocaleDateString()}</span>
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
      <Card>
        <CardHeader>
          <Skeleton className="h-8 w-[300px]" />
          <Skeleton className="h-5 w-[250px] mt-2" />
        </CardHeader>
      </Card>
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-[200px]" />
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-[200px]" />
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

