/**
 * Utility functions for contact data manipulation
 */

/**
 * Obfuscate email address for privacy
 * Example: john.doe@example.com -> j***@example.com
 */
export function obfuscateEmail(email: string): string {
  const [local, domain] = email.split('@');
  return `${local[0]}***@${domain}`;
}

/**
 * Obfuscate phone number for privacy
 * Example: (555) 123-4567 -> (555) ***-****
 */
export function obfuscatePhone(phone: string): string {
  const areaCode = phone.substring(0, 5); // "(555)"
  return `${areaCode} ***-****`;
}
