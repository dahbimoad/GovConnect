'use server';

import { prisma } from '@/lib/prisma';
import { requireDbUser } from '@/lib/auth/user';
import { UserRole } from '@prisma/client';
import type { ActionsResponse } from '@/lib/types/actions.type';
import { createErrorResponse, createSuccessResponse } from '@/lib/helpers/action-response';

export interface GetAdminAgenciesParams {
  page: number;
  pageSize: number;
  search?: string;
  state?: string;
  type?: string;
  county?: string;
  status?: string;
  sortBy?: 'name' | 'state' | 'type' | 'population' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export interface AdminAgencyListItem {
  id: string;
  name: string;
  state: string;
  stateCode: string | null;
  type: string;
  population: number | null;
  county: string | null;
  website: string | null;
  phone: string | null;
  mailingAddress: string | null;
  physicalAddress: string | null;
  totalSchools: number | null;
  totalStudents: number | null;
  status: string | null;
  createdAt: Date;
  updatedAt: Date;
  _count: {
    contacts: number;
  };
}

export interface GetAdminAgenciesResponse {
  agencies: AdminAgencyListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/**
 * Get all agencies for admin with more fields than user view
 * Admin-only access
 */
export async function getAdminAgencies(
  params: GetAdminAgenciesParams
): Promise<ActionsResponse<GetAdminAgenciesResponse>> {
  try {
    const user = await requireDbUser();

    // Check admin permission
    if (user.role !== UserRole.ADMIN) {
      return createErrorResponse('Unauthorized: Admin access required');
    }

    const {
      page,
      pageSize,
      search,
      state,
      type,
      county,
      status,
      sortBy = 'name',
      sortOrder = 'asc',
    } = params;

    // Build where clause
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { state: { contains: search, mode: 'insensitive' } },
        { county: { contains: search, mode: 'insensitive' } },
        { stateCode: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (state) {
      where.state = state;
    }

    if (type) {
      where.type = type;
    }

    if (county) {
      where.county = county;
    }

    if (status) {
      where.status = status;
    }

    // Fetch agencies and total count
    const [agencies, total] = await Promise.all([
      prisma.agency.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { [sortBy]: sortOrder },
        include: {
          _count: {
            select: { contacts: true },
          },
        },
      }),
      prisma.agency.count({ where }),
    ]);

    const totalPages = Math.ceil(total / pageSize);

    return createSuccessResponse({
      agencies: agencies as AdminAgencyListItem[],
      total,
      page,
      pageSize,
      totalPages,
    });
  } catch (error) {
    console.error('Error fetching admin agencies:', error);
    return createErrorResponse('Failed to fetch agencies');
  }
}

