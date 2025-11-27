'use server';

import { prisma } from '@/lib/prisma';
import { requireDbUser } from '@/lib/auth/user';
import { UserRole, Prisma } from '@prisma/client';
import type { ActionsResponse } from '@/lib/types/actions.type';
import { createErrorResponse, createSuccessResponse } from '@/lib/helpers/action-response';

export interface ImportHistoryRecord {
  id: string;
  importType: string;
  status: string;
  fileName: string | null;
  totalRows: number;
  imported: number;
  skipped: number;
  errors: string[];
  fileSize: number | null;
  duration: number | null;
  createdAt: Date;
  user: {
    email: string;
    firstName: string | null;
    lastName: string | null;
  };
}

export interface GetImportHistoryParams {
  page?: number;
  pageSize?: number;
  importType?: 'CONTACTS' | 'AGENCIES';
  status?: 'SUCCESS' | 'PARTIAL' | 'FAILED';
}

export interface GetImportHistoryResponse {
  records: ImportHistoryRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/**
 * Get import history with pagination and filters
 */
export async function getImportHistory(
  params: GetImportHistoryParams = {}
): Promise<ActionsResponse<GetImportHistoryResponse>> {
  try {
    const admin = await requireDbUser();

    if (admin.role !== UserRole.ADMIN) {
      return createErrorResponse('Unauthorized');
    }

    const { page = 1, pageSize = 20, importType, status } = params;

    // Build where clause
    const where: Prisma.ImportHistoryWhereInput = {};
    if (importType) where.importType = importType;
    if (status) where.status = status;

    // Get total count
    const total = await prisma.importHistory.count({ where });

    // Get paginated records
    const records = await prisma.importHistory.findMany({
      where,
      include: {
        user: {
          select: {
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    return createSuccessResponse({
      records: records.map(record => ({
        ...record,
        errors: record.errors as string[],
      })),
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    });
  } catch (error) {
    console.error('Error fetching import history:', error);
    return createErrorResponse('Failed to fetch import history');
  }
}

/**
 * Get import statistics
 */
export async function getImportStats(): Promise<
  ActionsResponse<{
    totalImports: number;
    successfulImports: number;
    failedImports: number;
    totalRecordsImported: number;
    last24Hours: number;
    byType: {
      contacts: number;
      agencies: number;
    };
  }>
> {
  try {
    const admin = await requireDbUser();

    if (admin.role !== UserRole.ADMIN) {
      return createErrorResponse('Unauthorized');
    }

    const [
      totalImports,
      successfulImports,
      failedImports,
      totalRecordsImported,
      last24Hours,
      contactsImports,
      agenciesImports,
    ] = await Promise.all([
      prisma.importHistory.count(),
      prisma.importHistory.count({ where: { status: 'SUCCESS' } }),
      prisma.importHistory.count({ where: { status: 'FAILED' } }),
      prisma.importHistory.aggregate({
        _sum: { imported: true },
      }),
      prisma.importHistory.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
          },
        },
      }),
      prisma.importHistory.count({ where: { importType: 'CONTACTS' } }),
      prisma.importHistory.count({ where: { importType: 'AGENCIES' } }),
    ]);

    return createSuccessResponse({
      totalImports,
      successfulImports,
      failedImports,
      totalRecordsImported: totalRecordsImported._sum.imported || 0,
      last24Hours,
      byType: {
        contacts: contactsImports,
        agencies: agenciesImports,
      },
    });
  } catch (error) {
    console.error('Error fetching import stats:', error);
    return createErrorResponse('Failed to fetch import statistics');
  }
}

/**
 * Delete import history record
 */
export async function deleteImportHistory(id: string): Promise<ActionsResponse<void>> {
  try {
    const admin = await requireDbUser();

    if (admin.role !== UserRole.ADMIN) {
      return createErrorResponse('Unauthorized');
    }

    await prisma.importHistory.delete({
      where: { id },
    });

    return createSuccessResponse(undefined);
  } catch (error) {
    console.error('Error deleting import history:', error);
    return createErrorResponse('Failed to delete import history');
  }
}
