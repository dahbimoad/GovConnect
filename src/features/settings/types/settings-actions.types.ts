export interface UsageHistoryItem {
  id: string;
  contactName: string;
  contactEmail: string;
  agencyName: string;
  agencyState: string;
  unlockedAt: Date;
}

export interface GetUsageHistoryParams {
  page: number;
  pageSize: number;
  startDate?: Date;
  endDate?: Date;
  search?: string;
}

export interface GetUsageHistoryResponse {
  history: UsageHistoryItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
