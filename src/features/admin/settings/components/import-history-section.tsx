'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { 
  History, 
  FileSpreadsheet, 
  Users, 
  Building2, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useImportHistory, useImportStats, useDeleteImportHistory } from '../hooks/use-import-history';
import { format } from 'date-fns';
import { toast } from 'sonner';

export function ImportHistorySection() {
  const [page, setPage] = useState(1);
  const [importTypeFilter, setImportTypeFilter] = useState<'CONTACTS' | 'AGENCIES' | undefined>();
  const [statusFilter, setStatusFilter] = useState<'SUCCESS' | 'PARTIAL' | 'FAILED' | undefined>();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const pageSize = 10;

  const { data: historyResponse, isLoading: historyLoading } = useImportHistory({
    page,
    pageSize,
    importType: importTypeFilter,
    status: statusFilter,
  });

  const { data: statsResponse, isLoading: statsLoading } = useImportStats();
  const deleteMutation = useDeleteImportHistory();

  const history = historyResponse?.status === 'SUCCESS' ? historyResponse.data : null;
  const stats = statsResponse?.status === 'SUCCESS' ? statsResponse.data : null;

  const handleDelete = () => {
    if (!deleteId) return;

    deleteMutation.mutate(deleteId, {
      onSuccess: () => {
        toast.success('Import record deleted');
        setDeleteId(null);
      },
      onError: () => {
        toast.error('Failed to delete import record');
      },
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'SUCCESS':
        return <Badge className="bg-green-600"><CheckCircle2 className="h-3 w-3 mr-1" />Success</Badge>;
      case 'PARTIAL':
        return <Badge className="bg-yellow-600"><AlertCircle className="h-3 w-3 mr-1" />Partial</Badge>;
      case 'FAILED':
        return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Failed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getTypeBadge = (type: string) => {
    return type === 'CONTACTS' ? (
      <Badge variant="outline" className="gap-1">
        <Users className="h-3 w-3" />
        Contacts
      </Badge>
    ) : (
      <Badge variant="outline" className="gap-1">
        <Building2 className="h-3 w-3" />
        Agencies
      </Badge>
    );
  };

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return 'N/A';
    const kb = bytes / 1024;
    return kb < 1024 ? `${kb.toFixed(1)} KB` : `${(kb / 1024).toFixed(1)} MB`;
  };

  const formatDuration = (ms: number | null) => {
    if (!ms) return 'N/A';
    return ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(1)}s`;
  };

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Imports</CardTitle>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">{stats?.totalImports || 0}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Successful</CardTitle>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold text-green-600">{stats?.successfulImports || 0}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Records Imported</CardTitle>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">{stats?.totalRecordsImported.toLocaleString() || 0}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Last 24 Hours</CardTitle>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">{stats?.last24Hours || 0}</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Import History Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <History className="h-5 w-5" />
                Import History
              </CardTitle>
              <CardDescription>
                View all data import operations with detailed results
              </CardDescription>
            </div>
          </div>

          {/* Filters */}
          <div className="flex gap-2 pt-4">
            <Select
              value={importTypeFilter || 'all'}
              onValueChange={(value) => {
                setImportTypeFilter(value === 'all' ? undefined : value as 'CONTACTS' | 'AGENCIES');
                setPage(1);
              }}
            >
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="CONTACTS">Contacts</SelectItem>
                <SelectItem value="AGENCIES">Agencies</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={statusFilter || 'all'}
              onValueChange={(value) => {
                setStatusFilter(value === 'all' ? undefined : value as 'SUCCESS' | 'PARTIAL' | 'FAILED');
                setPage(1);
              }}
            >
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="SUCCESS">Success</SelectItem>
                <SelectItem value="PARTIAL">Partial</SelectItem>
                <SelectItem value="FAILED">Failed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {historyLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : !history || history.records.length === 0 ? (
            <div className="text-center py-12">
              <FileSpreadsheet className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Import History</h3>
              <p className="text-muted-foreground">
                Import history will appear here once you start importing data
              </p>
            </div>
          ) : (
            <>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>File</TableHead>
                      <TableHead>User</TableHead>
                      <TableHead className="text-right">Imported</TableHead>
                      <TableHead className="text-right">Skipped</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Duration</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {history.records.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell className="font-medium">
                          {format(new Date(record.createdAt), 'MMM dd, yyyy HH:mm')}
                        </TableCell>
                        <TableCell>{getTypeBadge(record.importType)}</TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="text-sm">{record.fileName || 'Unknown'}</span>
                            <span className="text-xs text-muted-foreground">
                              {formatFileSize(record.fileSize)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="text-sm">
                              {record.user.firstName && record.user.lastName
                                ? `${record.user.firstName} ${record.user.lastName}`
                                : record.user.email}
                            </span>
                            {record.user.firstName && record.user.lastName && (
                              <span className="text-xs text-muted-foreground">{record.user.email}</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-medium text-green-600">
                          {record.imported}
                        </TableCell>
                        <TableCell className="text-right text-muted-foreground">
                          {record.skipped}
                        </TableCell>
                        <TableCell>{getStatusBadge(record.status)}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {formatDuration(record.duration)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeleteId(record.id)}
                            className="h-8 w-8 p-0"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {history.totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <div className="text-sm text-muted-foreground">
                    Showing {((history.page - 1) * history.pageSize) + 1} to{' '}
                    {Math.min(history.page * history.pageSize, history.total)} of {history.total} records
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={history.page === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(p => Math.min(history.totalPages, p + 1))}
                      disabled={history.page === history.totalPages}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Import Record?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this import history record. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
