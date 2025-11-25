// TODO: Agency type definitions
// Based on CSV columns: name, state, type, population, county, website, phone, addresses

export type Agency = {
  id: string;
  name: string;
  state: string;
  type: string; // 'City', 'County', etc.
  population?: number;
  county?: string;
  website?: string;
  phone?: string;
  addresses?: string;
  createdAt: Date;
  updatedAt: Date;
};

export type AgencyFilters = {
  search?: string;
  state?: string;
  type?: string;
  page?: number;
  take?: number;
};
