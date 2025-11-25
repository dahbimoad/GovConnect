import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Seed Agencies
  console.log('📍 Seeding agencies...');
  
  const agencies = [
    {
      id: '00526332-fc4b-493f-af37-b3d861246551',
      name: 'City of Everett',
      state: 'Washington',
      stateCode: 'WA',
      type: 'City',
      population: 111083,
      county: 'Snohomish County',
      website: 'https://www.everettwa.gov',
      phone: null,
    },
    {
      id: '00609d42-b1d2-48a0-808e-b833209058a6',
      name: 'Miami County',
      state: 'Ohio',
      stateCode: 'OH',
      type: 'County',
      population: 109549,
      county: null,
      website: 'https://www.co.miami.oh.us',
      phone: null,
    },
    {
      id: '0177445d-b027-46c3-a3de-96ffce157179',
      name: 'Livingston County',
      state: 'Michigan',
      stateCode: 'MI',
      type: 'County',
      population: 195143,
      county: null,
      website: 'https://milivcounty.gov/',
      phone: null,
    },
    {
      id: '0302a4cc-375e-4102-9cb6-9e3003df55bc',
      name: 'City of Glendale',
      state: 'California',
      stateCode: 'CA',
      type: 'City',
      population: 192270,
      county: 'Los Angeles County',
      website: 'https://www.glendaleca.gov',
      phone: null,
    },
    {
      id: '0303d05b-af57-48bf-8229-ab05e1dc61a8',
      name: 'City of Mesa',
      state: 'Arizona',
      stateCode: 'AZ',
      type: 'City',
      population: 507478,
      county: 'Maricopa County',
      website: 'https://www.mesaaz.gov',
      phone: null,
    },
  ];

  for (const agency of agencies) {
    await prisma.agency.upsert({
      where: { id: agency.id },
      update: agency,
      create: agency,
    });
  }

  console.log(`✅ Seeded ${agencies.length} agencies`);

  // Seed Contacts
  console.log('👥 Seeding contacts...');

  const contacts = [
    {
      id: '000378cf-0104-4205-a356-35771e8887a1',
      agencyId: '00526332-fc4b-493f-af37-b3d861246551', // City of Everett
      firstName: 'Cindy',
      lastName: 'Moore',
      email: 'cmoore@everettwa.gov',
      phone: '(425) 338-5173',
      title: 'Assistant City Engineer',
      department: 'Public Works - Engineering',
    },
    {
      id: '000460ac-c75c-423f-aab1-bceeb8535740',
      agencyId: '00609d42-b1d2-48a0-808e-b833209058a6', // Miami County
      firstName: 'Henry Flood',
      lastName: 'Doaty',
      email: 'hfdoaty@miamicounty.gov',
      phone: '(937) 440-5923',
      title: 'County Commissioner',
      department: 'Board of Commissioners',
    },
    {
      id: '000a8571-4e6e-4117-a5ab-f130d829a191',
      agencyId: '0177445d-b027-46c3-a3de-96ffce157179', // Livingston County
      firstName: 'Jeff',
      lastName: 'Roberts',
      email: 'jroberts@livgov.com',
      phone: '(517) 546-0500',
      title: 'Emergency Services Director',
      department: 'Emergency Management',
    },
    {
      id: '00184eff-c0c0-4ad6-b1b1-d714186a2cb0',
      agencyId: '0302a4cc-375e-4102-9cb6-9e3003df55bc', // City of Glendale
      firstName: 'Stephanie',
      lastName: 'Walter',
      email: 's.walter@glendaleca.gov',
      phone: '(818) 548-2000',
      title: 'Council Member',
      department: 'City Council',
    },
    {
      id: '0019bfb9-3955-4a26-b745-3bf7dabc83f8',
      agencyId: '0303d05b-af57-48bf-8229-ab05e1dc61a8', // City of Mesa
      firstName: 'Lyla',
      lastName: 'Rogers',
      email: 'lrogers@mesaaz.gov',
      phone: '(480) 644-2011',
      title: 'Public Works Administrator',
      department: 'Public Works',
    },
    {
      id: '00037145-75ef-4290-bdf6-ebe00ac76277',
      agencyId: '00526332-fc4b-493f-af37-b3d861246551', // City of Everett
      firstName: 'Sarah',
      lastName: 'Johnson',
      email: 'sjohnson@everettwa.gov',
      phone: '(425) 257-8700',
      title: 'City Manager',
      department: 'City Administration',
    },
  ];

  for (const contact of contacts) {
    await prisma.contact.upsert({
      where: { id: contact.id },
      update: contact,
      create: contact,
    });
  }

  console.log(`✅ Seeded ${contacts.length} contacts`);

  console.log('🎉 Seed completed successfully!');
}

main()
  .catch((error) => {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
