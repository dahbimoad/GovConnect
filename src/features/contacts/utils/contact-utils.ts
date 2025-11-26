
export function obfuscateEmail(email: string): string {
  if (!email || !email.includes('@')) return '***@***';
  
  const [local, domain] = email.split('@');
  if (!local || !domain) return '***@***';
  
  return `${local[0]}***@${domain}`;
}


export function obfuscatePhone(phone: string): string {
  if (!phone) return '—';
  
  // Remove all non-digit characters to normalize
  const cleaned = phone.replace(/\D/g, '');
  
  // Handle 11-digit number (with country code 1)
  if (cleaned.length === 11 && cleaned[0] === '1') {
    return `+1 (${cleaned.substring(1, 4)}) ***-****`;
  }
  
  // Handle 10-digit number
  if (cleaned.length === 10) {
    return `(${cleaned.substring(0, 3)}) ***-****`;
  }
  
  // Handle 7-digit number (no area code)
  if (cleaned.length === 7) {
    return `***-****`;
  }
  
  // Fallback: show first 3 characters and obfuscate rest
  const visiblePart = phone.substring(0, Math.min(3, phone.length));
  return `${visiblePart}***`;
}
