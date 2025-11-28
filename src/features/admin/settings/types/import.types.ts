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
