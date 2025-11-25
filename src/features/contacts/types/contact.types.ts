// TODO: Contact type definitions
// Based on CSV columns: first_name, last_name, email, phone, title, department, agency_id

export type Contact = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  title: string;
  department: string;
  agencyId: string;
  createdAt: Date;
  updatedAt: Date;
};

export type ContactUnlock = {
  id: string;
  userId: string;
  contactId: string;
  unlockedAt: Date;
};

export type ContactFilters = {
  agencyId?: string;
  search?: string;
  page?: number;
  take?: number;
};

// Helper to obfuscate sensitive data
export function obfuscateEmail(email: string): string {
  const [local, domain] = email.split('@');
  return `${local[0]}***@${domain}`;
}

export function obfuscatePhone(phone: string): string {
  // (555) 123-4567 -> (555) ***-****
  const areaCode = phone.substring(0, 5); // "(555)"
  return `${areaCode} ***-****`;
}
