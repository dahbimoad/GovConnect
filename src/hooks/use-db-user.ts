'use client';

import { useQuery } from '@tanstack/react-query';
import { User } from '@prisma/client';

type DbUser = Pick<User, 'id' | 'email' | 'firstName' | 'lastName' | 'role' | 'tier' | 'createdAt'>;

/**
 * Fetch current user from database (includes role and tier)
 * Use this in client components instead of Clerk's useUser when you need role/tier
 */
async function fetchDbUser(): Promise<DbUser | null> {
    const response = await fetch('/api/user/me');
    
    if (!response.ok) {
        if (response.status === 401) {
            return null; // Not authenticated
        }
        throw new Error('Failed to fetch user');
    }
    
    return response.json();
}

/**
 * Hook to get current user with database fields (role, tier)
 * Returns { user, isLoading, error }
 */
export function useDbUser() {
    return useQuery({
        queryKey: ['current-user'],
        queryFn: fetchDbUser,
        staleTime: 5 * 60 * 1000, // 5 minutes
        retry: 1,
    });
}
