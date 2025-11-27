'use server';

import { prisma } from '@/lib/prisma';
import { requireDbUser } from '@/lib/auth/user';
import { UserRole, UserStatus, UserTier } from '@prisma/client';
import type { ActionsResponse } from '@/lib/types/actions.type';
import { createErrorResponse, createSuccessResponse } from '@/lib/helpers/action-response';
import { format } from 'date-fns';
import { parse } from 'csv-parse/sync';
import { contactImportSchema, agencyImportSchema, validateRow, type ContactImportRow, type AgencyImportRow } from '../lib/csv-validation';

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

    // Build CSV - Format matches import template
    const headers = [
      'name',
      'state',
      'stateCode',
      'type',
      'county',
      'population',
      'website',
    ];

    const rows = agencies.map((agency) => [
      agency.name,
      agency.state,
      agency.stateCode || '',
      agency.type,
      agency.county || '',
      agency.population?.toString() || '',
      agency.website || '',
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

    // Build CSV - Format matches import template
    const headers = [
      'firstName',
      'lastName',
      'email',
      'phone',
      'title',
      'department',
      'emailType',
      'contactFormUrl',
      'agencyId',
    ];

    const rows = contacts.map((contact) => [
      contact.firstName,
      contact.lastName,
      contact.email,
      contact.phone || '',
      contact.title || '',
      contact.department || '',
      contact.emailType || '',
      contact.contactFormUrl || '',
      contact.agencyId,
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
 * Import contacts from CSV with validation and transactions
 * Expected format: firstName,lastName,email,phone,title,department,emailType,agencyId
 */
export async function importContacts(
  csvData: string,
  fileName?: string,
  fileSize?: number
): Promise<
  ActionsResponse<{
    imported: number;
    skipped: number;
    errors: string[];
  }>
> {
  const startTime = Date.now();
  
  try {
    const admin = await requireDbUser();

    if (admin.role !== UserRole.ADMIN) {
      return createErrorResponse('Unauthorized: Admin access required');
    }

    // Parse CSV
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
      return createErrorResponse(`Missing required columns: ${missingHeaders.join(', ')}`);
    }

    let imported = 0;
    let skipped = 0;
    const errors: string[] = [];

    // ✅ Batch fetch all agencies upfront
    const agencyIds = [...new Set(records.map((r) => r.agencyId).filter(Boolean))];
    const agencies = await prisma.agency.findMany({
      where: { id: { in: agencyIds } },
      select: { id: true },
    });
    const agencyMap = new Map(agencies.map((a) => [a.id, true]));

    // ✅ Batch fetch existing contacts
    const contactEmails = records.map((r) => r.email).filter(Boolean);
    const existingContacts = await prisma.contact.findMany({
      where: { email: { in: contactEmails } },
      select: { email: true, agencyId: true },
    });
    const existingContactsMap = new Map(
      existingContacts.map((c) => [`${c.email}:${c.agencyId}`, true])
    );

    // ✅ Validate all rows first (fail fast)
    const validatedRows: { rowNumber: number; data: ContactImportRow }[] = [];
    
    for (let i = 0; i < records.length; i++) {
      const row = records[i];
      const rowNumber = i + 2;

      // ✅ Zod validation
      const validation = validateRow(contactImportSchema, row, rowNumber);
      
      if (!validation.success) {
        skipped++;
        errors.push(...validation.errors);
        continue;
      }

      // Check if agency exists
      if (!agencyMap.has(validation.data.agencyId)) {
        skipped++;
        errors.push(`Row ${rowNumber}: Agency ID ${validation.data.agencyId} not found`);
        continue;
      }

      // Check if contact already exists
      const contactKey = `${validation.data.email}:${validation.data.agencyId}`;
      if (existingContactsMap.has(contactKey)) {
        skipped++;
        errors.push(`Row ${rowNumber}: Contact already exists`);
        continue;
      }

      validatedRows.push({ rowNumber, data: validation.data });
      existingContactsMap.set(contactKey, true); // Prevent duplicates within same import
    }

    // ✅ Import in transaction (all or nothing per batch)
    if (validatedRows.length > 0) {
      try {
        await prisma.$transaction(
          validatedRows.map(({ data }) =>
            prisma.contact.create({
              data: {
                firstName: data.firstName,
                lastName: data.lastName,
                email: data.email,
                phone: data.phone || null,
                title: data.title || null,
                department: data.department || null,
                emailType: data.emailType || null,
                contactFormUrl: data.contactFormUrl || null,
                agencyId: data.agencyId,
              },
            })
          )
        );
        imported = validatedRows.length;
      } catch (error) {
        const duration = Date.now() - startTime;
        await saveImportHistory({
          userId: admin.id,
          importType: 'CONTACTS',
          status: 'FAILED',
          fileName,
          fileSize,
          totalRows: records.length,
          imported: 0,
          skipped: records.length,
          errors: [(error instanceof Error ? error.message : 'Transaction failed')],
          duration,
        });
        return createErrorResponse('Transaction failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
      }
    }

    // Calculate final status and duration
    const duration = Date.now() - startTime;
    const status = imported === records.length ? 'SUCCESS' : imported > 0 ? 'PARTIAL' : 'FAILED';

    // Save to import history
    await saveImportHistory({
      userId: admin.id,
      importType: 'CONTACTS',
      status,
      fileName,
      fileSize,
      totalRows: records.length,
      imported,
      skipped,
      errors: errors.slice(0, 50), // Store up to 50 errors
      duration,
    });

    return createSuccessResponse({
      imported,
      skipped,
      errors: errors.slice(0, 20), // Show first 20 errors to user
    });
  } catch (error) {
    console.error('Error importing contacts:', error);
    
    // Try to save error to history
    try {
      const admin = await requireDbUser();
      await saveImportHistory({
        userId: admin.id,
        importType: 'CONTACTS',
        status: 'FAILED',
        fileName,
        fileSize,
        totalRows: 0,
        imported: 0,
        skipped: 0,
        errors: [(error instanceof Error ? error.message : 'Unknown error')],
        duration: Date.now() - startTime,
      });
    } catch (historyError) {
      console.error('Failed to save import history:', historyError);
    }
    
    return createErrorResponse('Failed to import contacts');
  }
}

/**
 * Import agencies from CSV with validation and transactions
 * Expected format: name,state,stateCode,type,county,population
 */
export async function importAgencies(
  csvData: string,
  fileName?: string,
  fileSize?: number
): Promise<
  ActionsResponse<{
    imported: number;
    skipped: number;
    errors: string[];
  }>
> {
  const startTime = Date.now();
  
  try {
    const admin = await requireDbUser();

    if (admin.role !== UserRole.ADMIN) {
      return createErrorResponse('Unauthorized: Admin access required');
    }

    // Parse CSV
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
      return createErrorResponse(`Missing required columns: ${missingHeaders.join(', ')}`);
    }

    let imported = 0;
    let skipped = 0;
    const errors: string[] = [];

    // ✅ Batch fetch existing agencies
    const agencyKeys = records
      .filter((r) => r.name && r.state)
      .map((r) => ({ name: r.name, state: r.state }));
    
    const existingAgencies = await prisma.agency.findMany({
      where: { OR: agencyKeys },
      select: { name: true, state: true },
    });
    const existingAgenciesMap = new Map(
      existingAgencies.map((a) => [`${a.name}:${a.state}`, true])
    );

    // ✅ Validate all rows first
    const validatedRows: { rowNumber: number; data: AgencyImportRow }[] = [];
    
    for (let i = 0; i < records.length; i++) {
      const row = records[i];
      const rowNumber = i + 2;

      // ✅ Zod validation
      const validation = validateRow(agencyImportSchema, row, rowNumber);
      
      if (!validation.success) {
        skipped++;
        errors.push(...validation.errors);
        continue;
      }

      // Check if agency already exists
      const agencyKey = `${validation.data.name}:${validation.data.state}`;
      if (existingAgenciesMap.has(agencyKey)) {
        skipped++;
        errors.push(`Row ${rowNumber}: Agency already exists`);
        continue;
      }

      validatedRows.push({ rowNumber, data: validation.data });
      existingAgenciesMap.set(agencyKey, true); // Prevent duplicates within same import
    }

    // ✅ Import in transaction
    if (validatedRows.length > 0) {
      try {
        await prisma.$transaction(
          validatedRows.map(({ data }) =>
            prisma.agency.create({
              data: {
                name: data.name,
                state: data.state,
                stateCode: data.stateCode || null,
                type: data.type,
                county: data.county || null,
                population: data.population ? parseInt(data.population) : null,
                website: data.website || null,
              },
            })
          )
        );
        imported = validatedRows.length;
      } catch (error) {
        const duration = Date.now() - startTime;
        await saveImportHistory({
          userId: admin.id,
          importType: 'AGENCIES',
          status: 'FAILED',
          fileName,
          fileSize,
          totalRows: records.length,
          imported: 0,
          skipped: records.length,
          errors: [(error instanceof Error ? error.message : 'Transaction failed')],
          duration,
        });
        return createErrorResponse('Transaction failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
      }
    }

    // Calculate final status and duration
    const duration = Date.now() - startTime;
    const status = imported === records.length ? 'SUCCESS' : imported > 0 ? 'PARTIAL' : 'FAILED';

    // Save to import history
    await saveImportHistory({
      userId: admin.id,
      importType: 'AGENCIES',
      status,
      fileName,
      fileSize,
      totalRows: records.length,
      imported,
      skipped,
      errors: errors.slice(0, 50),
      duration,
    });

    return createSuccessResponse({
      imported,
      skipped,
      errors: errors.slice(0, 20), // Show first 20 errors to user
    });
  } catch (error) {
    console.error('Error importing agencies:', error);
    
    // Try to save error to history
    try {
      const admin = await requireDbUser();
      await saveImportHistory({
        userId: admin.id,
        importType: 'AGENCIES',
        status: 'FAILED',
        fileName,
        fileSize,
        totalRows: 0,
        imported: 0,
        skipped: 0,
        errors: [(error instanceof Error ? error.message : 'Unknown error')],
        duration: Date.now() - startTime,
      });
    } catch (historyError) {
      console.error('Failed to save import history:', historyError);
    }
    
    return createErrorResponse('Failed to import agencies');
  }
}

/**
 * Helper function to save import history
 */
async function saveImportHistory(data: {
  userId: string;
  importType: 'CONTACTS' | 'AGENCIES';
  status: 'SUCCESS' | 'PARTIAL' | 'FAILED';
  fileName?: string;
  fileSize?: number;
  totalRows: number;
  imported: number;
  skipped: number;
  errors: string[];
  duration: number;
}) {
  try {
    await prisma.importHistory.create({
      data: {
        userId: data.userId,
        importType: data.importType,
        status: data.status,
        fileName: data.fileName || null,
        fileSize: data.fileSize || null,
        totalRows: data.totalRows,
        imported: data.imported,
        skipped: data.skipped,
        errors: data.errors,
        duration: data.duration,
      },
    });
  } catch (error) {
    console.error('Failed to save import history:', error);
    // Don't throw - we don't want to fail the import because history failed
  }
}
