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
  sortBy?: 'name' | 'state' | 'type' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export interface AdminAgencyListItem {
  id: string;
  name: string;
  state: string;
  stateCode: string | null;
  type: string;
  county: string | null;
  createdAt: Date;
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
 * Get all agencies for admin - Clean list view
 */
export async function getAdminAgencies(
  params: GetAdminAgenciesParams
): Promise<ActionsResponse<GetAdminAgenciesResponse>> {
  try {
    const user = await requireDbUser();

    if (user.role !== UserRole.ADMIN) {
      return createErrorResponse('Unauthorized: Admin access required');
    }

    const {
      page,
      pageSize,
      search,
      state,
      type,
      sortBy = 'name',
      sortOrder = 'asc',
    } = params;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { state: { contains: search, mode: 'insensitive' } },
        { county: { contains: search, mode: 'insensitive' } },
        { type: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (state) {
      where.state = state;
    }

    if (type) {
      where.type = type;
    }

    const [agencies, total] = await Promise.all([
      prisma.agency.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { [sortBy]: sortOrder },
        select: {
          id: true,
          name: true,
          state: true,
          stateCode: true,
          type: true,
          county: true,
          createdAt: true,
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

/**
 * Get single agency with ALL details + contacts
 */
export async function getAgencyDetails(
  agencyId: string
): Promise<ActionsResponse<{
  agency: {
    id: string;
    name: string;
    state: string;
    stateCode: string | null;
    type: string;
    population: number | null;
    county: string | null;
    website: string | null;
    createdAt: Date;
    updatedAt: Date;
  };
  contacts: Array<{
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string | null;
    title: string | null;
    department: string | null;
  }>;
}>> {
  try {
    const user = await requireDbUser();

    if (user.role !== UserRole.ADMIN) {
      return createErrorResponse('Unauthorized: Admin access required');
    }

    const agency = await prisma.agency.findUnique({
      where: { id: agencyId },
      include: {
        contacts: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
            title: true,
            department: true,
          },
          orderBy: {
            lastName: 'asc',
          },
        },
      },
    });

    if (!agency) {
      return createErrorResponse('Agency not found');
    }

    return createSuccessResponse({
      agency,
      contacts: agency.contacts,
    });
  } catch (error) {
    console.error('Error fetching agency details:', error);
    return createErrorResponse('Failed to fetch agency details');
  }
}

export interface GetAgenciesForSelectParams {
  search?: string;
  page?: number;
  limit?: number;
}

export interface AgencySelectItem {
  id: string;
  name: string;
  state: string;
  stateCode: string | null;
  type: string;
  county: string | null;
}

export interface GetAgenciesForSelectResponse {
  agencies: AgencySelectItem[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

/**
 * Get agencies for select/combobox with pagination and search
 * Optimized for dropdowns with millions of records
 */
export async function getAgenciesForSelect(
  params: GetAgenciesForSelectParams = {}
): Promise<ActionsResponse<GetAgenciesForSelectResponse>> {
  try {
    const user = await requireDbUser();

    if (user.role !== UserRole.ADMIN) {
      return createErrorResponse('Unauthorized: Admin access required');
    }

    const { search = '', page = 1, limit = 50 } = params;
    const skip = (page - 1) * limit;

    // Build where clause for search
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { state: { contains: search, mode: 'insensitive' } },
            { stateCode: { contains: search, mode: 'insensitive' } },
            { county: { contains: search, mode: 'insensitive' } },
            { type: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {};

    const [agencies, total] = await Promise.all([
      prisma.agency.findMany({
        where,
        select: {
          id: true,
          name: true,
          state: true,
          stateCode: true,
          type: true,
          county: true,
        },
        orderBy: [
          { state: 'asc' },
          { name: 'asc' },
        ],
        skip,
        take: limit,
      }),
      prisma.agency.count({ where }),
    ]);

    return createSuccessResponse({
      agencies,
      total,
      page,
      limit,
      hasMore: skip + agencies.length < total,
    });
  } catch (error) {
    console.error('Error fetching agencies for select:', error);
    return createErrorResponse('Failed to fetch agencies');
  }
}
