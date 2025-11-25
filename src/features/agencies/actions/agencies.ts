'use server';

import { prisma } from '@/lib/prisma';
import { requireDbUser } from '@/lib/auth/user';
import type { ActionsResponse } from '@/lib/types/actions.type';
import type { Agency } from '@prisma/client';

// Helper functions
function createErrorResponse<T>(error: string): ActionsResponse<T> {
  return {
    status: 'ERROR',
    statusCode: 400,
    message: error,
    data: null,
  };
}

function createSuccessResponse<T>(data: T): ActionsResponse<T> {
  return {
    status: 'SUCCESS',
    statusCode: 200,
    message: 'Success',
    data,
  };
}

export interface GetAgenciesParams {
  page: number;
  pageSize: number;
  search?: string;
  state?: string;
  type?: string;
  county?: string;
  sortBy?: 'name' | 'state' | 'type' | 'population';
  sortOrder?: 'asc' | 'desc';
}

export interface AgencyListItem {
  id: string;
  name: string;
  state: string;
  stateCode: string | null;
  type: string;
  population: number | null;
  county: string | null;
  website: string | null;
  phone: string | null;
  createdAt: Date;
  updatedAt: Date;
  _count?: {
    contacts: number;
  };
}

export interface GetAgenciesResponse {
  agencies: AgencyListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/**
 * Get all agencies with pagination, search, and filters
 * Accessible by all authenticated users
 */
export async function getAgencies(
  params: GetAgenciesParams
): Promise<ActionsResponse<GetAgenciesResponse>> {
  try {
    // Verify user is authenticated
    await requireDbUser();

    const {
      page,
      pageSize,
      search,
      state,
      type,
      county,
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
      agencies: agencies as AgencyListItem[],
      total,
      page,
      pageSize,
      totalPages,
    });
  } catch (error) {
    console.error('Error fetching agencies:', error);
    return createErrorResponse('Failed to fetch agencies');
  }
}

/**
 * Get a single agency by ID with its contacts
 */
export async function getAgencyById(
  agencyId: string
): Promise<ActionsResponse<Agency & { contacts: { id: string; firstName: string; lastName: string; title: string | null }[] }>> {
  try {
    // Verify user is authenticated
    await requireDbUser();

    const agency = await prisma.agency.findUnique({
      where: { id: agencyId },
      include: {
        contacts: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            title: true,
          },
        },
      },
    });

    if (!agency) {
      return createErrorResponse('Agency not found');
    }

    return createSuccessResponse(agency);
  } catch (error) {
    console.error('Error fetching agency:', error);
    return createErrorResponse('Failed to fetch agency');
  }
}
