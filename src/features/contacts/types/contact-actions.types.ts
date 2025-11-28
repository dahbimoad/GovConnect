export interface GetContactsParams {
  page: number;
  pageSize: number;
  search?: string;
  agencyId?: string;
  state?: string;
  type?: string;
  sortBy?: 'firstName' | 'lastName' | 'title';
  sortOrder?: 'asc' | 'desc';
}

export interface ContactListItem {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  title: string | null;
  department: string | null;
  agencyId: string;
  agency: {
    id: string;
    name: string;
    state: string;
    type: string;
  };
  isUnlocked: boolean;
}

export interface GetContactsResponse {
  contacts: ContactListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface UnlockContactResponse {
  contact: ContactListItem;
  unlockCount: number;
  remaining: number;
}

export interface GetUnlockedContactsParams {
  page: number;
  pageSize: number;
  search?: string;
  agencyId?: string;
  state?: string;
  type?: string;
  sortBy?: 'recent' | 'firstName' | 'lastName' | 'agency';
  sortOrder?: 'asc' | 'desc';
}

export interface UnlockedContactItem {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  title: string | null;
  department: string | null;
  agency: {
    id: string;
    name: string;
    state: string;
    type: string;
  };
  unlockedAt: Date;
}

export interface GetUnlockedContactsResponse {
  contacts: UnlockedContactItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
