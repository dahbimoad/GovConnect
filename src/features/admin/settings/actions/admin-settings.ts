'use server';

import { prisma } from '@/lib/prisma';
import { requireDbUser } from '@/lib/auth/user';
import { UserRole, UserStatus, UserTier } from '@prisma/client';
import type { ActionsResponse } from '@/lib/types/actions.type';
import { createErrorResponse, createSuccessResponse } from '@/lib/helpers/action-response';
import { format } from 'date-fns';
import { parse } from 'csv-parse/sync';

/**
 * Get system statistics for admin dashboard
 */
export async function getSystemStats(): Promise<
  ActionsResponse<{
    totalUsers: number;
    totalAgencies: number;
    totalContacts: number;
    totalUnlocks: number;
    activeUsers: number;
    suspendedUsers: number;
  }>
> {
  try {
    const admin = await requireDbUser();

    if (admin.role !== UserRole.ADMIN) {
      return createErrorResponse('Unauthorized: Admin access required');
    }

    const [totalUsers, totalAgencies, totalContacts, totalUnlocks, activeUsers, suspendedUsers] =
      await Promise.all([
        prisma.user.count(),
        prisma.agency.count(),
        prisma.contact.count(),
        prisma.contactUnlock.count(),
        prisma.user.count({ where: { status: 'ACTIVE' } }),
        prisma.user.count({ where: { status: 'SUSPENDED' } }),
      ]);

    return createSuccessResponse({
      totalUsers,
      totalAgencies,
      totalContacts,
      totalUnlocks,
      activeUsers,
      suspendedUsers,
    });
  } catch (error) {
    console.error('Error fetching system stats:', error);
    return createErrorResponse('Failed to fetch system statistics');
  }
}

/**
 * Export agencies to CSV with optional filters
 */
export async function exportAgencies(filters?: {
  state?: string;
  type?: string;
}): Promise<ActionsResponse<string>> {
  try {
    const admin = await requireDbUser();

    if (admin.role !== UserRole.ADMIN) {
      return createErrorResponse('Unauthorized: Admin access required');
    }

    // Build where clause based on filters
    const where: { state?: string; type?: string } = {};
    if (filters?.state) {
      where.state = filters.state;
    }
    if (filters?.type) {
      where.type = filters.type;
    }

    const agencies = await prisma.agency.findMany({
      where,
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { contacts: true },
        },
      },
    });

    // Build CSV
    const headers = [
      'ID',
      'Name',
      'State',
      'State Code',
      'Type',
      'County',
      'Population',
      'Total Contacts',
      'Created At',
    ];

    const rows = agencies.map((agency) => [
      agency.id,
      agency.name,
      agency.state,
      agency.stateCode || '',
      agency.type,
      agency.county || '',
      agency.population?.toString() || '',
      agency._count.contacts.toString(),
      format(agency.createdAt, 'yyyy-MM-dd HH:mm:ss'),
    ]);

    const csv = [
      headers.join(','),
      ...rows.map((row) =>
        row.map((cell) => `"${cell.toString().replace(/"/g, '""')}"`).join(',')
      ),
    ].join('\n');

    return createSuccessResponse(csv);
  } catch (error) {
    console.error('Error exporting agencies:', error);
    return createErrorResponse('Failed to export agencies');
  }
}

/**
 * Export contacts to CSV with optional filters
 */
export async function exportContacts(filters?: {
  agencyId?: string;
  state?: string;
}): Promise<ActionsResponse<string>> {
  try {
    const admin = await requireDbUser();

    if (admin.role !== UserRole.ADMIN) {
      return createErrorResponse('Unauthorized: Admin access required');
    }

    // Build where clause based on filters
    const where: { agencyId?: string; agency?: { state?: string } } = {};
    if (filters?.agencyId) {
      where.agencyId = filters.agencyId;
    }
    if (filters?.state) {
      where.agency = {
        state: filters.state,
      };
    }

    const contacts = await prisma.contact.findMany({
      where,
      orderBy: { lastName: 'asc' },
      include: {
        agency: {
          select: {
            name: true,
            state: true,
            type: true,
          },
        },
      },
    });

    // Build CSV
    const headers = [
      'ID',
      'First Name',
      'Last Name',
      'Email',
      'Phone',
      'Title',
      'Department',
      'Email Type',
      'Agency Name',
      'Agency State',
      'Agency Type',
      'Created At',
    ];

    const rows = contacts.map((contact) => [
      contact.id,
      contact.firstName,
      contact.lastName,
      contact.email,
      contact.phone || '',
      contact.title || '',
      contact.department || '',
      contact.emailType || '',
      contact.agency.name,
      contact.agency.state,
      contact.agency.type,
      format(contact.createdAt, 'yyyy-MM-dd HH:mm:ss'),
    ]);

    const csv = [
      headers.join(','),
      ...rows.map((row) =>
        row.map((cell) => `"${cell.toString().replace(/"/g, '""')}"`).join(',')
      ),
    ].join('\n');

    return createSuccessResponse(csv);
  } catch (error) {
    console.error('Error exporting contacts:', error);
    return createErrorResponse('Failed to export contacts');
  }
}

/**
 * Export users to CSV with optional filters
 */
export async function exportUsers(filters?: {
  role?: UserRole;
  tier?: string;
  status?: UserStatus;
}): Promise<ActionsResponse<string>> {
  try {
    const admin = await requireDbUser();

    if (admin.role !== UserRole.ADMIN) {
      return createErrorResponse('Unauthorized: Admin access required');
    }

    // Build where clause based on filters
    const where: { role?: UserRole; tier?: UserTier; status?: UserStatus } = {};
    if (filters?.role) {
      where.role = filters.role;
    }
    if (filters?.tier) {
      where.tier = filters.tier as UserTier;
    }
    if (filters?.status) {
      where.status = filters.status;
    }

    const users = await prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { contactUnlocks: true },
        },
      },
    });

    // Build CSV
    const headers = [
      'ID',
      'Clerk ID',
      'Email',
      'First Name',
      'Last Name',
      'Role',
      'Tier',
      'Status',
      'Total Unlocks',
      'Created At',
      'Updated At',
    ];

    const rows = users.map((user) => [
      user.id,
      user.clerkId,
      user.email,
      user.firstName || '',
      user.lastName || '',
      user.role,
      user.tier,
      user.status,
      user._count.contactUnlocks.toString(),
      format(user.createdAt, 'yyyy-MM-dd HH:mm:ss'),
      format(user.updatedAt, 'yyyy-MM-dd HH:mm:ss'),
    ]);

    const csv = [
      headers.join(','),
      ...rows.map((row) =>
        row.map((cell) => `"${cell.toString().replace(/"/g, '""')}"`).join(',')
      ),
    ].join('\n');

    return createSuccessResponse(csv);
  } catch (error) {
    console.error('Error exporting users:', error);
    return createErrorResponse('Failed to export users');
  }
}

/**
 * Import contacts from CSV with optimized batch queries
 * Expected format: firstName,lastName,email,phone,title,department,emailType,agencyId
 */
export async function importContacts(csvData: string): Promise<
  ActionsResponse<{
    imported: number;
    skipped: number;
    errors: string[];
  }>
> {
  try {
    const admin = await requireDbUser();

    if (admin.role !== UserRole.ADMIN) {
      return createErrorResponse('Unauthorized: Admin access required');
    }

    // Parse CSV using proper parser (handles commas in quotes, etc.)
    let records: Record<string, string>[];
    try {
      records = parse(csvData, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
        relax_quotes: true,
      }) as Record<string, string>[];
    } catch (error) {
      return createErrorResponse('Invalid CSV format: ' + (error instanceof Error ? error.message : 'Parse error'));
    }

    if (records.length === 0) {
      return createErrorResponse('CSV file is empty');
    }

    // Validate headers
    const requiredHeaders = ['firstName', 'lastName', 'email', 'agencyId'];
    const firstRecord = records[0];
    const missingHeaders = requiredHeaders.filter((h) => !(h in firstRecord));
    if (missingHeaders.length > 0) {
      return createErrorResponse(
        `Missing required columns: ${missingHeaders.join(', ')}`
      );
    }

    let imported = 0;
    let skipped = 0;
    const errors: string[] = [];

    // ✅ OPTIMIZATION: Batch fetch all agencies upfront
    const agencyIds = [...new Set(records.map((r) => r.agencyId).filter(Boolean))];
    const agencies = await prisma.agency.findMany({
      where: { id: { in: agencyIds } },
      select: { id: true },
    });
    const agencyMap = new Map(agencies.map((a) => [a.id, true]));

    // ✅ OPTIMIZATION: Batch fetch existing contacts
    const contactEmails = records.map((r) => r.email).filter(Boolean);
    const existingContacts = await prisma.contact.findMany({
      where: { email: { in: contactEmails } },
      select: { email: true, agencyId: true },
    });
    const existingContactsMap = new Map(
      existingContacts.map((c) => [`${c.email}:${c.agencyId}`, true])
    );

    // Process each row
    for (let i = 0; i < records.length; i++) {
      const row = records[i];
      const rowNumber = i + 2; // +2 because: array is 0-indexed and CSV has header row

      try {
        // Validate required fields
        if (!row.firstName || !row.lastName || !row.email || !row.agencyId) {
          skipped++;
          errors.push(`Row ${rowNumber}: Missing required fields`);
          continue;
        }

        // Check if agency exists (from pre-fetched map)
        if (!agencyMap.has(row.agencyId)) {
          skipped++;
          errors.push(`Row ${rowNumber}: Agency ID ${row.agencyId} not found`);
          continue;
        }

        // Check if contact already exists (from pre-fetched map)
        const contactKey = `${row.email}:${row.agencyId}`;
        if (existingContactsMap.has(contactKey)) {
          skipped++;
          errors.push(`Row ${rowNumber}: Contact with email ${row.email} already exists`);
          continue;
        }

        // Create contact
        await prisma.contact.create({
          data: {
            firstName: row.firstName,
            lastName: row.lastName,
            email: row.email,
            phone: row.phone || null,
            title: row.title || null,
            department: row.department || null,
            emailType: row.emailType || null,
            agencyId: row.agencyId,
          },
        });

        // Mark as existing for subsequent rows in same import
        existingContactsMap.set(contactKey, true);

        imported++;
      } catch (error) {
        skipped++;
        errors.push(`Row ${rowNumber}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    return createSuccessResponse({
      imported,
      skipped,
      errors: errors.slice(0, 10), // Limit to first 10 errors
    });
  } catch (error) {
    console.error('Error importing contacts:', error);
    return createErrorResponse('Failed to import contacts');
  }
}

/**
 * Import agencies from CSV with optimized batch queries
 * Expected format: name,state,stateCode,type,county,population
 */
export async function importAgencies(csvData: string): Promise<
  ActionsResponse<{
    imported: number;
    skipped: number;
    errors: string[];
  }>
> {
  try {
    const admin = await requireDbUser();

    if (admin.role !== UserRole.ADMIN) {
      return createErrorResponse('Unauthorized: Admin access required');
    }

    // Parse CSV using proper parser (handles commas in quotes, etc.)
    let records: Record<string, string>[];
    try {
      records = parse(csvData, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
        relax_quotes: true,
      }) as Record<string, string>[];
    } catch (error) {
      return createErrorResponse('Invalid CSV format: ' + (error instanceof Error ? error.message : 'Parse error'));
    }

    if (records.length === 0) {
      return createErrorResponse('CSV file is empty');
    }

    // Validate headers
    const requiredHeaders = ['name', 'state', 'type'];
    const firstRecord = records[0];
    const missingHeaders = requiredHeaders.filter((h) => !(h in firstRecord));
    if (missingHeaders.length > 0) {
      return createErrorResponse(
        `Missing required columns: ${missingHeaders.join(', ')}`
      );
    }

    let imported = 0;
    let skipped = 0;
    const errors: string[] = [];

    // ✅ OPTIMIZATION: Batch fetch existing agencies upfront
    const agencyKeys = records
      .filter((r) => r.name && r.state)
      .map((r) => ({ name: r.name, state: r.state }));
    
    const existingAgencies = await prisma.agency.findMany({
      where: {
        OR: agencyKeys,
      },
      select: { name: true, state: true },
    });
    const existingAgenciesMap = new Map(
      existingAgencies.map((a) => [`${a.name}:${a.state}`, true])
    );

    // Process each row
    for (let i = 0; i < records.length; i++) {
      const row = records[i];
      const rowNumber = i + 2; // +2 because: array is 0-indexed and CSV has header row

      try {
        // Validate required fields
        if (!row.name || !row.state || !row.type) {
          skipped++;
          errors.push(`Row ${rowNumber}: Missing required fields`);
          continue;
        }

        // Check if agency already exists (from pre-fetched map)
        const agencyKey = `${row.name}:${row.state}`;
        if (existingAgenciesMap.has(agencyKey)) {
          skipped++;
          errors.push(`Row ${rowNumber}: Agency ${row.name} in ${row.state} already exists`);
          continue;
        }

        // Create agency
        await prisma.agency.create({
          data: {
            name: row.name,
            state: row.state,
            stateCode: row.stateCode || null,
            type: row.type,
            county: row.county || null,
            population: row.population ? parseInt(row.population) : null,
          },
        });

        // Mark as existing for subsequent rows in same import
        existingAgenciesMap.set(agencyKey, true);

        imported++;
      } catch (error) {
        skipped++;
        errors.push(`Row ${rowNumber}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    return createSuccessResponse({
      imported,
      skipped,
      errors: errors.slice(0, 10), // Limit to first 10 errors
    });
  } catch (error) {
    console.error('Error importing agencies:', error);
    return createErrorResponse('Failed to import agencies');
  }
}
