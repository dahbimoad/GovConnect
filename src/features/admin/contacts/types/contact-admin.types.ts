export interface GetAdminContactsParams {
  page: number;
  pageSize: number;
  search?: string;
  agencyId?: string;
  state?: string;
  type?: string;
  sortBy?: 'firstName' | 'lastName' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export interface AdminContactListItem {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  title: string | null;
  createdAt: Date;
  agency: {
    id: string;
    name: string;
    state: string;
    type: string;
  };
}

export interface GetAdminContactsResponse {
  contacts: AdminContactListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CreateContactInput {
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  title: string | null;
  department: string | null;
  emailType: string | null;
  contactFormUrl: string | null;
  firmId: string | null;
  agencyId: string;
}

export interface UpdateContactInput {
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  title: string | null;
  department: string | null;
  emailType: string | null;
  contactFormUrl: string | null;
  firmId: string | null;
  agencyId: string;
}
