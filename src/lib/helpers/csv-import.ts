import { parse } from 'csv-parse/sync';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { validateRow } from '@/features/admin/settings/lib/csv-validation';
import type { ActionsResponse } from '@/lib/types/actions.type';
import { createErrorResponse, createSuccessResponse } from './action-response';

export interface CsvImportConfig<TSchema, TData> {
  schema: z.ZodSchema<TSchema>;
  importType: 'CONTACTS' | 'AGENCIES';
  requiredHeaders: string[];
  validateUniqueness: (validatedRows: Array<{ rowNumber: number; data: TSchema }>) => Promise<{
    uniqueMap: Map<string, boolean>;
    errors: string[];
  }>;
  createMany: (validatedData: TSchema[]) => Promise<Prisma.BatchPayload>;
  transformRow?: (data: TSchema) => TData;
}

export interface CsvImportResult {
  imported: number;
  skipped: number;
  errors: string[];
}

/**
 * Generic CSV import function that handles parsing, validation, and database insertion
 * Eliminates code duplication between contact and agency imports
 */
export async function importCsv<TSchema, TData = TSchema>(
  csvData: string,
  config: CsvImportConfig<TSchema, TData>
): Promise<CsvImportResult> {
  // Parse CSV
  let records: Record<string, string>[];
  try {
    records = parse(csvData, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      relax_quotes: true,
    }) as Record<string, string>[];
  } catch (error) {
    throw new Error(
      'Invalid CSV format: ' + (error instanceof Error ? error.message : 'Parse error')
    );
  }

  if (records.length === 0) {
    throw new Error('CSV file is empty');
  }

  // Validate headers
  const firstRecord = records[0];
  const missingHeaders = config.requiredHeaders.filter((h) => !(h in firstRecord));
  if (missingHeaders.length > 0) {
    throw new Error(`Missing required columns: ${missingHeaders.join(', ')}`);
  }

  let imported = 0;
  let skipped = 0;
  const errors: string[] = [];

  // ✅ Validate all rows first (fail fast)
  const validatedRows: Array<{ rowNumber: number; data: TSchema }> = [];

  for (let i = 0; i < records.length; i++) {
    const row = records[i];
    const rowNumber = i + 2; // +2 for header row + 0-index

    // ✅ Zod validation
    const validation = validateRow(config.schema, row, rowNumber);

    if (!validation.success) {
      skipped++;
      errors.push(...validation.errors);
      continue;
    }

    validatedRows.push({ rowNumber, data: validation.data });
  }

  if (validatedRows.length === 0) {
    return { imported: 0, skipped, errors };
  }

  // ✅ Check for uniqueness constraints
  const { uniqueMap, errors: uniquenessErrors } = await config.validateUniqueness(
    validatedRows
  );

  // Filter out duplicates
  const finalValidatedRows = validatedRows.filter(({ rowNumber, data }) => {
    const key = getUniqueKey(data, config.importType);
    if (uniqueMap.has(key)) {
      skipped++;
      errors.push(`Row ${rowNumber}: Duplicate record`);
      return false;
    }
    uniqueMap.set(key, true); // Mark as seen for within-import duplicate detection
    return true;
  });

  skipped += uniquenessErrors.length;
  errors.push(...uniquenessErrors);

  // ✅ Import in transaction
  if (finalValidatedRows.length > 0) {
    try {
      const dataToInsert = finalValidatedRows.map(({ data }) =>
        config.transformRow ? config.transformRow(data) : data
      ) as TSchema[];

      await config.createMany(dataToInsert);
      imported = finalValidatedRows.length;
    } catch (error) {
      throw new Error(
        'Transaction failed: ' + (error instanceof Error ? error.message : 'Unknown error')
      );
    }
  }

  return {
    imported,
    skipped,
    errors: errors.slice(0, 50), // Limit to 50 errors
  };
}

/**
 * Helper to generate unique key based on import type
 */
function getUniqueKey(data: unknown, importType: 'CONTACTS' | 'AGENCIES'): string {
  if (importType === 'CONTACTS') {
    const contact = data as { email: string; agencyId: string };
    return `${contact.email}:${contact.agencyId}`;
  } else {
    const agency = data as { name: string; state: string };
    return `${agency.name}:${agency.state}`;
  }
}

/**
 * Wrapper that adds metadata tracking and error handling
 */
export async function importCsvWithMetadata<TSchema, TData = TSchema>(
  csvData: string,
  config: CsvImportConfig<TSchema, TData>,
  metadata: {
    userId: string;
    fileName?: string;
    fileSize?: number;
    saveHistory: (data: {
      userId: string;
      importType: 'CONTACTS' | 'AGENCIES';
      status: 'SUCCESS' | 'PARTIAL' | 'FAILED';
      fileName?: string;
      fileSize?: number;
      totalRows: number;
      imported: number;
      skipped: number;
      errors: string[];
      duration: number;
    }) => Promise<void>;
  }
): Promise<ActionsResponse<CsvImportResult>> {
  const startTime = Date.now();
  let totalRows = 0;

  try {
    // Quick parse to get row count
    const records = parse(csvData, {
      columns: true,
      skip_empty_lines: true,
    });
    totalRows = Array.isArray(records) ? records.length : 0;

    const result = await importCsv(csvData, config);
    const duration = Date.now() - startTime;
    const status =
      result.imported === totalRows ? 'SUCCESS' : result.imported > 0 ? 'PARTIAL' : 'FAILED';

    // Save to import history
    await metadata.saveHistory({
      userId: metadata.userId,
      importType: config.importType,
      status,
      fileName: metadata.fileName,
      fileSize: metadata.fileSize,
      totalRows,
      imported: result.imported,
      skipped: result.skipped,
      errors: result.errors,
      duration,
    });

    return createSuccessResponse({
      imported: result.imported,
      skipped: result.skipped,
      errors: result.errors.slice(0, 20), // Show first 20 to user
    });
  } catch (error) {
    const duration = Date.now() - startTime;

    // Try to save error to history
    try {
      await metadata.saveHistory({
        userId: metadata.userId,
        importType: config.importType,
        status: 'FAILED',
        fileName: metadata.fileName,
        fileSize: metadata.fileSize,
        totalRows,
        imported: 0,
        skipped: totalRows,
        errors: [error instanceof Error ? error.message : 'Unknown error'],
        duration,
      });
    } catch (historyError) {
      console.error('Failed to save import history:', historyError);
    }

    return createErrorResponse(
      error instanceof Error ? error.message : `Failed to import ${config.importType.toLowerCase()}`
    );
  }
}
