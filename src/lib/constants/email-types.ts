/**
 * Email type constants for contact email classification
 */

export const EMAIL_TYPES = [
  { 
    value: 'direct', 
    label: 'Direct', 
    description: 'Personal work email address',
    icon: '👤'
  },
  { 
    value: 'generic', 
    label: 'Generic', 
    description: 'Department or info@ email',
    icon: '📧'
  },
  { 
    value: 'office', 
    label: 'Office', 
    description: 'Shared office email',
    icon: '🏢'
  },
  { 
    value: 'department', 
    label: 'Department', 
    description: 'Department-specific email',
    icon: '🏛️'
  },
  { 
    value: 'personal', 
    label: 'Personal', 
    description: 'Personal email address',
    icon: '✉️'
  },
] as const;

export type EmailType = typeof EMAIL_TYPES[number]['value'];

export const EMAIL_TYPE_VALUES = EMAIL_TYPES.map(t => t.value);

/**
 * Get email type details by value
 */
export function getEmailTypeDetails(value: string | null | undefined) {
  if (!value) return null;
  return EMAIL_TYPES.find(t => t.value === value);
}
