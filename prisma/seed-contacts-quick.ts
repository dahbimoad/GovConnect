import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

/**
 * Quick seed: Import only first 100 contacts for testing
 */
async function quickSeedContacts() {
  console.log('🚀 Quick seeding 100 contacts for testing...\n');
  
  const csvPath = path.join(process.cwd(), 'csv-data', 'contacts_contact_rows.csv');
  const content = fs.readFileSync(csvPath, 'utf-8');
  const lines = content.split('\n').filter(line => line.trim());
  
  const headers = lines[0].split(',').map(h => h.trim());
  
  let imported = 0;
  let skipped = 0;
  
  // Only process first 101 lines (1 header + 100 data rows)
  const maxLines = Math.min(101, lines.length);
  
  for (let i = 1; i < maxLines; i++) {
    const values = lines[i].split(',');
    const row: Record<string, string> = {};
    
    headers.forEach((header, index) => {
      row[header] = values[index]?.trim() || '';
    });
    
    try {
      // Verify agency exists
      const agency = await prisma.agency.findFirst({
        where: { id: row.agency_id },
      });
      
      if (!agency) {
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
    } catch (error) {
      skipped++;
    }
  }
  
  console.log(`✅ Quick seed complete: ${imported} contacts imported, ${skipped} skipped\n`);
  
  const totalContacts = await prisma.contact.count();
  console.log(`📊 Total contacts in database: ${totalContacts}`);
}

quickSeedContacts()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

