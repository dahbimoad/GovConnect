'use client';

import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Download,
  Filter,
  Upload,
  FileSpreadsheet,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Building2,
  Users,
  UserCog,
  FileDown,
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { UserRole, UserStatus, UserTier } from '@/lib/types/user.type';
import {
  exportAgencies,
  exportContacts,
  exportUsers,
  importAgencies,
  importContacts,
} from '../actions/admin-settings';
import { getAgencyStates, getAgencyTypes } from '../actions/get-filter-options';
import { IMPORT_CONFIG } from '@/lib/config/env';

// File size limit from environment config
const MAX_FILE_SIZE = IMPORT_CONFIG.MAX_FILE_SIZE || 5 * 1024 * 1024;

export function DataManagementSection() {
  const [isExporting, setIsExporting] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState<string | null>(null);
  const [importResult, setImportResult] = useState<{
    type: string;
    imported: number;
    skipped: number;
    errors: string[];
  } | null>(null);

  // Export filters state
  const [agencyFilters, setAgencyFilters] = useState<{ state?: string; type?: string }>({});
  const [contactFilters, setContactFilters] = useState<{ agencyId?: string; state?: string }>({});
  const [userFilters, setUserFilters] = useState<{ 
    role?: UserRole; 
    tier?: UserTier; 
    status?: UserStatus 
  }>({});

  // Dynamic filter options
  const [availableStates, setAvailableStates] = useState<string[]>([]);
  const [availableTypes, setAvailableTypes] = useState<string[]>([]);
  const [isLoadingFilters, setIsLoadingFilters] = useState(true);

  const contactsInputRef = useRef<HTMLInputElement>(null);
  const agenciesInputRef = useRef<HTMLInputElement>(null);

  // Fetch filter options on mount
  useEffect(() => {
    async function loadFilters() {
      try {
        const [statesRes, typesRes] = await Promise.all([
          getAgencyStates(),
          getAgencyTypes(),
        ]);

        if (statesRes.status === 'SUCCESS' && statesRes.data) {
          setAvailableStates(statesRes.data);
        }
        if (typesRes.status === 'SUCCESS' && typesRes.data) {
          setAvailableTypes(typesRes.data);
        }
      } catch (error) {
        console.error('Failed to load filters:', error);
      } finally {
        setIsLoadingFilters(false);
      }
    }
    loadFilters();
  }, []);

  const handleExport = async (type: 'agencies' | 'contacts' | 'users') => {
    setIsExporting(type);
    try {
      let response;
      let filename: string;
      let filterDescription = '';

      switch (type) {
        case 'agencies':
          response = await exportAgencies(agencyFilters);
          filterDescription = agencyFilters.state || agencyFilters.type ? '-filtered' : '';
          filename = `agencies-export${filterDescription}-${format(new Date(), 'yyyy-MM-dd')}.csv`;
          break;
        case 'contacts':
          response = await exportContacts(contactFilters);
          filterDescription = contactFilters.state || contactFilters.agencyId ? '-filtered' : '';
          filename = `contacts-export${filterDescription}-${format(new Date(), 'yyyy-MM-dd')}.csv`;
          break;
        case 'users':
          response = await exportUsers(userFilters);
          filterDescription = userFilters.role || userFilters.tier || userFilters.status ? '-filtered' : '';
          filename = `users-export${filterDescription}-${format(new Date(), 'yyyy-MM-dd')}.csv`;
          break;
      }

      if (response.status === 'ERROR') {
        throw new Error(response.message);
      }

      // Create blob and download
      const blob = new Blob([response.data!], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      toast.success('Export complete!', {
        description: `Downloaded ${type} data to CSV`,
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : `Failed to export ${type}`);
    } finally {
      setIsExporting(null);
    }
  };

  const handleImportClick = (type: 'contacts' | 'agencies') => {
    if (type === 'contacts') {
      contactsInputRef.current?.click();
    } else {
      agenciesInputRef.current?.click();
    }
  };

  const handleFileSelect = async (
    event: React.ChangeEvent<HTMLInputElement>,
    type: 'contacts' | 'agencies'
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // ✅ Validate file type
    if (!file.name.endsWith('.csv')) {
      toast.error('Please select a valid CSV file');
      return;
    }

    // ✅ Validate file size
    if (file.size > MAX_FILE_SIZE) {
      const maxSizeMB = (MAX_FILE_SIZE / (1024 * 1024)).toFixed(0);
      toast.error('File too large', {
        description: `Maximum file size is ${maxSizeMB}MB. Your file is ${(file.size / (1024 * 1024)).toFixed(2)}MB`,
      });
      return;
    }

    setIsImporting(type);
    setImportResult(null);

    try {
      const csvData = await file.text();

      let response;
      if (type === 'contacts') {
        response = await importContacts(csvData, file.name, file.size);
      } else {
        response = await importAgencies(csvData, file.name, file.size);
      }

      if (response.status === 'ERROR') {
        throw new Error(response.message);
      }

      const result = response.data!;
      setImportResult({ type, ...result });

      if (result.imported > 0) {
        toast.success(`Import successful!`, {
          description: `Imported ${result.imported} ${type}, skipped ${result.skipped}`,
        });
      } else {
        toast.warning('No records imported', {
          description: `Skipped ${result.skipped} records. Check errors below.`,
        });
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : `Failed to import ${type}`);
    } finally {
      setIsImporting(null);
      // Reset file input
      event.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Export Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Export Data
          </CardTitle>
          <CardDescription>
            Download system data as CSV files for backup or analysis
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            {/* Export Agencies */}
            <div className="flex flex-col rounded-lg border p-4">
              <div className="flex items-center gap-2 mb-2">
                <Building2 className="h-5 w-5 text-primary" />
                <h4 className="font-semibold">Agencies</h4>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Export agencies with optional filters
              </p>
              
              {/* Filters */}
              <div className="space-y-2 mb-4 flex-1">
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                  <Filter className="h-3 w-3" />
                  <span>Filters (optional)</span>
                </div>
                <Select
                  value={agencyFilters.state || 'all'}
                  onValueChange={(value) => 
                    setAgencyFilters(prev => ({ ...prev, state: value === 'all' ? undefined : value }))
                  }
                  disabled={isLoadingFilters}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder={isLoadingFilters ? "Loading..." : "All States"} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All States</SelectItem>
                    {availableStates.map(state => (
                      <SelectItem key={state} value={state}>{state}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                
                <Select
                  value={agencyFilters.type || 'all'}
                  onValueChange={(value) => 
                    setAgencyFilters(prev => ({ ...prev, type: value === 'all' ? undefined : value }))
                  }
                  disabled={isLoadingFilters}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder={isLoadingFilters ? "Loading..." : "All Types"} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {availableTypes.map(type => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {/* Spacer to match height with Users card */}
                <div className="h-[38px]" />
              </div>

              <Button
                onClick={() => handleExport('agencies')}
                disabled={isExporting === 'agencies'}
                variant="outline"
                className="w-full mt-auto"
              >
                {isExporting === 'agencies' ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Exporting...
                  </>
                ) : (
                  <>
                    <FileSpreadsheet className="h-4 w-4 mr-2" />
                    Export CSV
                  </>
                )}
              </Button>
            </div>

            {/* Export Contacts */}
            <div className="flex flex-col rounded-lg border p-4">
              <div className="flex items-center gap-2 mb-2">
                <Users className="h-5 w-5 text-primary" />
                <h4 className="font-semibold">Contacts</h4>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Export contacts with optional filters
              </p>

              {/* Filters */}
              <div className="space-y-2 mb-4 flex-1">
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                  <Filter className="h-3 w-3" />
                  <span>Filters (optional)</span>
                </div>
                <Select
                  value={contactFilters.state || 'all'}
                  onValueChange={(value) => 
                    setContactFilters(prev => ({ ...prev, state: value === 'all' ? undefined : value }))
                  }
                  disabled={isLoadingFilters}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder={isLoadingFilters ? "Loading..." : "All States"} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All States</SelectItem>
                    {availableStates.map(state => (
                      <SelectItem key={state} value={state}>{state}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {/* Spacers to match height with Users card */}
                <div className="h-[38px]" />
                <div className="h-[38px]" />
              </div>

              <Button
                onClick={() => handleExport('contacts')}
                disabled={isExporting === 'contacts'}
                variant="outline"
                className="w-full mt-auto"
              >
                {isExporting === 'contacts' ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Exporting...
                  </>
                ) : (
                  <>
                    <FileSpreadsheet className="h-4 w-4 mr-2" />
                    Export CSV
                  </>
                )}
              </Button>
            </div>

            {/* Export Users */}
            <div className="flex flex-col rounded-lg border p-4">
              <div className="flex items-center gap-2 mb-2">
                <UserCog className="h-5 w-5 text-primary" />
                <h4 className="font-semibold">Users</h4>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Export users with optional filters
              </p>

              {/* Filters */}
              <div className="space-y-2 mb-4 flex-1">
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                  <Filter className="h-3 w-3" />
                  <span>Filters (optional)</span>
                </div>
                <Select
                  value={userFilters.role || 'all'}
                  onValueChange={(value) => 
                    setUserFilters(prev => ({ 
                      ...prev, 
                      role: value === 'all' ? undefined : value as UserRole 
                    }))
                  }
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="All Roles" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Roles</SelectItem>
                    <SelectItem value="USER">Users</SelectItem>
                    <SelectItem value="ADMIN">Admins</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={userFilters.tier || 'all'}
                  onValueChange={(value) => 
                    setUserFilters(prev => ({ 
                      ...prev, 
                      tier: value === 'all' ? undefined : value as UserTier 
                    }))
                  }
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="All Tiers" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Tiers</SelectItem>
                    <SelectItem value="FREE">Free</SelectItem>
                    <SelectItem value="PRO">Pro</SelectItem>
                    <SelectItem value="ENTERPRISE">Enterprise</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={userFilters.status || 'all'}
                  onValueChange={(value) => 
                    setUserFilters(prev => ({ 
                      ...prev, 
                      status: value === 'all' ? undefined : value as UserStatus 
                    }))
                  }
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="SUSPENDED">Suspended</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={() => handleExport('users')}
                disabled={isExporting === 'users'}
                variant="outline"
                className="w-full mt-auto"
              >
                {isExporting === 'users' ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Exporting...
                  </>
                ) : (
                  <>
                    <FileSpreadsheet className="h-4 w-4 mr-2" />
                    Export CSV
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Import Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Import Data
          </CardTitle>
          <CardDescription>
            Upload CSV files to bulk add contacts or agencies (Max {(IMPORT_CONFIG.MAX_FILE_SIZE / (1024 * 1024)).toFixed(0)}MB per file)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Import Contacts */}
            <div className="flex flex-col gap-3 rounded-lg border p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  <h4 className="font-semibold">Import Contacts</h4>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-2">
                Required: firstName, lastName, email, agencyId<br />
                Optional: phone, title, department, emailType, contactFormUrl
              </p>
              <Button
                variant="outline"
                size="sm"
                asChild
                className="w-full"
              >
                <a href="/templates/contacts-import-template.csv" download>
                  <FileDown className="h-4 w-4 mr-2" />
                  Download Template
                </a>
              </Button>
              <input
                ref={contactsInputRef}
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e) => handleFileSelect(e, 'contacts')}
              />
              <Button
                onClick={() => handleImportClick('contacts')}
                disabled={isImporting === 'contacts'}
                variant="outline"
                className="w-full"
              >
                {isImporting === 'contacts' ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Importing...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4 mr-2" />
                    Upload CSV
                  </>
                )}
              </Button>
            </div>

            {/* Import Agencies */}
            <div className="flex flex-col gap-3 rounded-lg border p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-primary" />
                  <h4 className="font-semibold">Import Agencies</h4>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-2">
                Required: name, state, type<br />
                Optional: stateCode, county, population, website
              </p>
              <Button
                variant="outline"
                size="sm"
                asChild
                className="w-full"
              >
                <a href="/templates/agencies-import-template.csv" download>
                  <FileDown className="h-4 w-4 mr-2" />
                  Download Template
                </a>
              </Button>
              <input
                ref={agenciesInputRef}
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e) => handleFileSelect(e, 'agencies')}
              />
              <Button
                onClick={() => handleImportClick('agencies')}
                disabled={isImporting === 'agencies'}
                variant="outline"
                className="w-full"
              >
                {isImporting === 'agencies' ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Importing...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4 mr-2" />
                    Upload CSV
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Import Results */}
          {importResult && (
            <Alert className={importResult.imported > 0 ? 'border-green-500' : 'border-yellow-500'}>
              <div className="flex items-start gap-2">
                {importResult.imported > 0 ? (
                  <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-yellow-500 mt-0.5" />
                )}
                <div className="flex-1 space-y-2">
                  <AlertDescription>
                    <div className="flex items-center gap-3 mb-2">
                      <Badge variant="secondary">
                        {importResult.imported} imported
                      </Badge>
                      <Badge variant="outline">
                        {importResult.skipped} skipped
                      </Badge>
                    </div>
                    {importResult.errors.length > 0 && (
                      <div className="mt-3">
                        <p className="text-sm font-medium mb-2">Errors:</p>
                        <ul className="text-xs space-y-1 text-muted-foreground">
                          {importResult.errors.map((error, idx) => (
                            <li key={idx}>• {error}</li>
                          ))}
                          {importResult.skipped > 10 && (
                            <li className="italic">... and more errors</li>
                          )}
                        </ul>
                      </div>
                    )}
                  </AlertDescription>
                </div>
              </div>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
