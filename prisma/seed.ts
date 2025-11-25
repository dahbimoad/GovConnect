import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

/**
 * Parse CSV file and return rows as objects
 */
function parseCSV(filePath: string): Record<string, string>[] {
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n').filter(line => line.trim());
  
  if (lines.length === 0) return [];
  
  // Get headers
  const headers = lines[0].split(',').map(h => h.trim());
  
  // Parse rows
  const rows: Record<string, string>[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',');
    const row: Record<string, string> = {};
    
    headers.forEach((header, index) => {
      row[header] = values[index]?.trim() || '';
    });
    
    rows.push(row);
  }
  
  return rows;
}

/**
 * Convert string to number or null
 */
function toNumber(value: string): number | null {
  if (!value || value === '') return null;
  const num = parseFloat(value);
  return isNaN(num) ? null : num;
}

/**
 * Convert string to integer or null
 */
function toInt(value: string): number | null {
  if (!value || value === '') return null;
  const num = parseInt(value, 10);
  return isNaN(num) ? null : num;
}

/**
 * Seed agencies from CSV
 */
async function seedAgencies() {
  console.log('🏛️  Seeding agencies...');
  
  const csvPath = path.join(process.cwd(), 'csv-data', 'agencies_agency_rows.csv');
  const rows = parseCSV(csvPath);
  
  console.log(`📊 Found ${rows.length} agencies in CSV`);
  
  let imported = 0;
  let skipped = 0;
  
  for (const row of rows) {
    try {
      // Check if agency already exists
      const existing = await prisma.agency.findFirst({
        where: { id: row.id },
      });
      
      if (existing) {
        skipped++;
        continue;
      }
      
      await prisma.agency.create({
        data: {
          id: row.id,
          name: row.name,
          state: row.state,
          stateCode: row.state_code || null,
          type: row.type,
          population: toInt(row.population),
          county: row.county || null,
          website: row.website || null,
          phone: row.phone || null,
          mailingAddress: row.mailing_address || null,
          physicalAddress: row.physical_address || null,
          totalSchools: toInt(row.total_schools),
          totalStudents: toInt(row.total_students),
          gradeSpan: row.grade_span || null,
          studentTeacherRatio: toNumber(row.student_teacher_ratio),
          locale: row.locale || null,
          csaCbsa: row.csa_cbsa || null,
          domainName: row.domain_name || null,
          supervisoryUnion: row.supervisory_union || null,
          status: row.status || 'active',
          createdAt: row.created_at ? new Date(row.created_at) : new Date(),
          updatedAt: row.updated_at ? new Date(row.updated_at) : new Date(),
        },
      });
      
      imported++;
      
      if (imported % 100 === 0) {
        console.log(`   ✓ Imported ${imported} agencies...`);
      }
    } catch (error) {
      console.error(`   ✗ Error importing agency ${row.name}:`, error);
    }
  }
  
  console.log(`✅ Agencies: ${imported} imported, ${skipped} skipped\n`);
}

/**
 * Seed contacts from CSV
 */
async function seedContacts() {
  console.log('👥 Seeding contacts...');
  
  const csvPath = path.join(process.cwd(), 'csv-data', 'contacts_contact_rows.csv');
  const rows = parseCSV(csvPath);
  
  console.log(`📊 Found ${rows.length} contacts in CSV`);
  
  let imported = 0;
  let skipped = 0;
  
  for (const row of rows) {
    try {
      // Check if contact already exists
      const existing = await prisma.contact.findFirst({
        where: { id: row.id },
      });
      
      if (existing) {
        skipped++;
        continue;
      }
      
      // Verify agency exists
      const agency = await prisma.agency.findFirst({
        where: { id: row.agency_id },
      });
      
      if (!agency) {
        console.warn(`   ⚠️  Agency not found for contact ${row.first_name} ${row.last_name} (agency_id: ${row.agency_id})`);
        skipped++;
        continue;
      }
      
      await prisma.contact.create({
        data: {
          id: row.id,
          agencyId: row.agency_id,
          firstName: row.first_name,
          lastName: row.last_name,
          email: row.email,
          phone: row.phone || null,
          title: row.title || null,
          department: row.department || null,
          emailType: row.email_type || null,
          contactFormUrl: row.contact_form_url || null,
          firmId: row.firm_id || null,
          createdAt: row.created_at ? new Date(row.created_at) : new Date(),
          updatedAt: row.updated_at ? new Date(row.updated_at) : new Date(),
        },
      });
      
      imported++;
      
      if (imported % 100 === 0) {
        console.log(`   ✓ Imported ${imported} contacts...`);
      }
    } catch (error) {
      console.error(`   ✗ Error importing contact ${row.first_name} ${row.last_name}:`, error);
    }
  }
  
  console.log(`✅ Contacts: ${imported} imported, ${skipped} skipped\n`);
}

/**
 * Main seed function
 */
async function main() {
  console.log('🌱 Starting database seed...\n');
  
  try {
    // Seed in order (agencies first, then contacts)
    await seedAgencies();
    await seedContacts();
    
    // Print summary
    const agencyCount = await prisma.agency.count();
    const contactCount = await prisma.contact.count();
    
    console.log('📊 Database Summary:');
    console.log(`   - Agencies: ${agencyCount}`);
    console.log(`   - Contacts: ${contactCount}`);
    console.log('\n✅ Seed completed successfully!');
  } catch (error) {
    console.error('❌ Seed failed:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
