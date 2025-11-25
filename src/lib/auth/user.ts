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

    try {
        const clerkUser = await currentUser();

        if (!clerkUser) {
            return null;
        }

        return clerkUser;
    } catch (error) {
        // User might be deleted from Clerk but still has session
        console.error('Error fetching Clerk user:', error);
        return null;
    }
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

    const email = clerkUser.emailAddresses[0]?.emailAddress || '';

    try {
        // First, try to find existing user by clerkId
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

        if (dbUser) {
            // Update profile if needed
            if (dbUser.email !== email || dbUser.firstName !== clerkUser.firstName || dbUser.lastName !== clerkUser.lastName) {
                dbUser = await prisma.user.update({
                    where: { clerkId: clerkUser.id },
                    data: {
                        email,
                        firstName: clerkUser.firstName,
                        lastName: clerkUser.lastName,
                    },
                    include: {
                        dailyUsage: {
                            where: {
                                date: new Date(new Date().toISOString().split('T')[0]),
                            },
                            take: 1,
                        },
                    },
                });
            }
            return dbUser;
        }

        // Check if user exists by email (might be from admin invitation with pending_ clerkId)
        const existingUserByEmail = await prisma.user.findUnique({
            where: { email },
        });

        // If user exists with pending_ clerkId, update it with real Clerk ID
        if (existingUserByEmail && existingUserByEmail.clerkId.startsWith('pending_')) {
            dbUser = await prisma.user.update({
                where: { id: existingUserByEmail.id },
                data: {
                    clerkId: clerkUser.id,
                    firstName: clerkUser.firstName || existingUserByEmail.firstName,
                    lastName: clerkUser.lastName || existingUserByEmail.lastName,
                    // Keep existing role and tier from admin invitation
                },
                include: {
                    dailyUsage: {
                        where: {
                            date: new Date(new Date().toISOString().split('T')[0]),
                        },
                        take: 1,
                    },
                },
            });

            return dbUser;
        }

        // If email exists with real clerkId, this is a conflict - return existing user
        if (existingUserByEmail) {
            return existingUserByEmail;
        }

        // Create new user
        dbUser = await prisma.user.create({
            data: {
                clerkId: clerkUser.id,
                email,
                firstName: clerkUser.firstName,
                lastName: clerkUser.lastName,
                tier: UserTier.FREE,
                role: UserRole.USER,
            },
            include: {
                dailyUsage: {
                    where: {
                        date: new Date(new Date().toISOString().split('T')[0]),
                    },
                    take: 1,
                },
            },
        });

        return dbUser;
    } catch (error) {
        console.error('Error in getOrCreateDbUser:', error);
        // If there's a race condition, try to fetch the user again
        const dbUser = await prisma.user.findUnique({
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
        return dbUser;
    }
}

/**
 * Sync Clerk user updates to database
 * Call this when user data changes in Clerk (via webhook)
 * IMPORTANT: Only updates profile info, never role/tier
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
            role: UserRole.USER, // Default for new users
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
    const { userId } = await auth();
    
    if (!userId) {
        throw new Error('Unauthorized: Not authenticated');
    }

    const dbUser = await prisma.user.findUnique({
        where: { clerkId: userId },
    });

    if (!dbUser) {
        throw new Error('User not found');
    }

    return dbUser;
}
