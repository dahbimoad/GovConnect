import { z } from 'zod';

/**
 * Validation schema for contact CSV import
 */
export const contactImportSchema = z.object({
  firstName: z.string().min(1, 'First name is required').max(100),
  lastName: z.string().min(1, 'Last name is required').max(100),
  email: z.string().email('Invalid email format').max(255),
  phone: z.string().max(50).optional().nullable(),
  title: z.string().max(200).optional().nullable(),
  department: z.string().max(200).optional().nullable(),
  emailType: z.string().max(50).optional().nullable(),
  contactFormUrl: z.string().url('Invalid URL format').max(500).optional().nullable().or(z.literal('')),
  agencyId: z.string().min(1, 'Agency ID is required'),
});

/**
 * Validation schema for agency CSV import
 */
export const agencyImportSchema = z.object({
  name: z.string().min(1, 'Agency name is required').max(500),
  state: z.string().min(1, 'State is required').max(100),
  stateCode: z.string().max(10).optional().nullable(),
  type: z.string().min(1, 'Type is required').max(50),
  county: z.string().max(100).optional().nullable(),
  population: z.string().regex(/^\d*$/, 'Population must be a number').optional().nullable(),
  website: z.string().url('Invalid URL format').max(500).optional().nullable().or(z.literal('')),
});

export type ContactImportRow = z.infer<typeof contactImportSchema>;
export type AgencyImportRow = z.infer<typeof agencyImportSchema>;

/**
 * Validates a single row and returns detailed errors
 */
export function validateRow<T>(
  schema: z.ZodSchema<T>,
  row: unknown,
  rowNumber: number
): { success: true; data: T } | { success: false; errors: string[] } {
  const result = schema.safeParse(row);
  
  if (result.success) {
    return { success: true, data: result.data };
  }
  
  const errors = result.error.errors.map(
    (err) => `Row ${rowNumber}, ${err.path.join('.')}: ${err.message}`
  );
  
  return { success: false, errors };
}


