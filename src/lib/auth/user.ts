import 'server-only';
import { auth, currentUser } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { UserRole, UserTier } from '@/lib/types/user.type';

/**
 * Get the current authenticated user from Clerk
 * Returns null if not authenticated
 */
export async function getCurrentUser() {
    const { userId } = await auth();
    
    if (!userId) {
        return null;
    }

    const clerkUser = await currentUser();
    
    if (!clerkUser) {
        return null;
    }

    return clerkUser;
}

/**
 * Get or create user in database from Clerk user
 * Syncs Clerk user data with our database
 */
export async function getOrCreateDbUser() {
    const clerkUser = await getCurrentUser();
    
    if (!clerkUser) {
        return null;
    }

    // Check if user exists in database
    let dbUser = await prisma.user.findUnique({
        where: { clerkId: clerkUser.id },
        include: {
            dailyUsage: {
                where: {
                    date: new Date(new Date().toISOString().split('T')[0]),
                },
                take: 1,
            },
        },
    });

    // Create user if doesn't exist
    if (!dbUser) {
        dbUser = await prisma.user.create({
            data: {
                clerkId: clerkUser.id,
                email: clerkUser.emailAddresses[0]?.emailAddress || '',
                firstName: clerkUser.firstName,
                lastName: clerkUser.lastName,
                tier: UserTier.FREE,
                role: UserRole.USER,
            },
            include: {
                dailyUsage: true,
            },
        });
    }

    return dbUser;
}

/**
 * Sync Clerk user updates to database
 * Call this when user data changes in Clerk
 */
export async function syncUserToDb(clerkUserId: string) {
    const clerkUser = await currentUser();
    
    if (!clerkUser || clerkUser.id !== clerkUserId) {
        return null;
    }

    const dbUser = await prisma.user.upsert({
        where: { clerkId: clerkUserId },
        update: {
            email: clerkUser.emailAddresses[0]?.emailAddress || '',
            firstName: clerkUser.firstName,
            lastName: clerkUser.lastName,
        },
        create: {
            clerkId: clerkUserId,
            email: clerkUser.emailAddresses[0]?.emailAddress || '',
            firstName: clerkUser.firstName,
            lastName: clerkUser.lastName,
            tier: UserTier.FREE,
            role: UserRole.USER,
        },
    });

    return dbUser;
}

/**
 * Require authentication - throw error if not authenticated
 * Use this in API routes and server actions
 */
export async function requireAuth() {
    const { userId } = await auth();
    
    if (!userId) {
        throw new Error('Unauthorized - Please sign in');
    }
    
    return userId;
}

/**
 * Get database user or throw error if not found
 * Use this when you need the user to exist in the database
 */
export async function requireDbUser() {
    const dbUser = await getOrCreateDbUser();
    
    if (!dbUser) {
        throw new Error('User not found');
    }
    
    return dbUser;
}
