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

export interface GetAgencyByIdParams {
  agencyId: string;
  page?: number;
  pageSize?: number;
  search?: string;
}

export interface AgencyWithContactsResponse {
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
    isUnlocked: boolean;
  }>;
  pagination: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
}

export interface AgencyFiltersResponse {
  types: string[];
  states: string[];
}
