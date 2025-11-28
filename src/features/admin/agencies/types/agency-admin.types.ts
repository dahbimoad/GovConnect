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

export interface AgencyFiltersResponse {
  types: string[];
  states: string[];
}

export interface CreateAgencyInput {
  name: string;
  state: string;
  stateCode: string | null;
  type: string;
  population: number | null;
  county: string | null;
  website: string | null;
}

export interface UpdateAgencyInput {
  name: string;
  state: string;
  stateCode: string | null;
  type: string;
  population: number | null;
  county: string | null;
  website: string | null;
}
