'use server';

import { createClerkClient } from '@clerk/backend';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { requireDbUser } from '@/lib/auth/user';
import { UserRole, UserTier, UserStatus } from '@prisma/client';
import type { ActionResponse } from '@/lib/types/actions.type';
import type {
    GetUsersParams,
    GetUsersResponse,
    CreateUserInput,
    UpdateUserRoleInput,
    UpdateUserTierInput,
    UpdateUserStatusInput,
    UserListItem,
} from '../types/user-management.types';

// Initialize Clerk client
const clerkClient = createClerkClient({
    secretKey: process.env.CLERK_SECRET_KEY,
});

// Helper functions to match expected response format
function createErrorResponse<T>(error: string): ActionResponse<T> {
    return {
        success: false,
        error,
        data: null as T,
    };
}

function createSuccessResponse<T>(data: T): ActionResponse<T> {
    return {
        success: true,
        data,
    };
}

/**
 * Get all users with pagination, search, and filters
 * Only accessible by admins
 */
export async function getUsers(
    params: GetUsersParams
): Promise<ActionResponse<GetUsersResponse>> {
    try {
        const admin = await requireDbUser();

        if (admin.role !== UserRole.ADMIN) {
            return createErrorResponse('Unauthorized: Admin access required');
        }

        const { page, pageSize, search, role, tier, status, sortBy = 'createdAt', sortOrder = 'desc' } = params;

        // Build where clause
        const where: any = {};

        if (search) {
            where.OR = [
                { email: { contains: search, mode: 'insensitive' } },
                { firstName: { contains: search, mode: 'insensitive' } },
                { lastName: { contains: search, mode: 'insensitive' } },
            ];
        }

        if (role) {
            where.role = role;
        }

        if (tier) {
            where.tier = tier;
        }

        if (status) {
            where.status = status;
        }

        // Fetch users and total count
        const [users, total] = await Promise.all([
            prisma.user.findMany({
                where,
                skip: (page - 1) * pageSize,
                take: pageSize,
                orderBy: { [sortBy]: sortOrder },
                select: {
                    id: true,
                    clerkId: true,
                    email: true,
                    firstName: true,
                    lastName: true,
                    role: true,
                    tier: true,
                    status: true,
                    createdAt: true,
                    updatedAt: true,
                },
            }),
            prisma.user.count({ where }),
        ]);

        const totalPages = Math.ceil(total / pageSize);

        return createSuccessResponse({
            users: users as UserListItem[],
            total,
            page,
            pageSize,
            totalPages,
        });
    } catch (error) {
        console.error('Error fetching users:', error);
        return createErrorResponse('Failed to fetch users');
    }
}

/**
 * Create a new user in Clerk and database
 * Sends invitation email via Clerk
 */
export async function createUser(
    input: CreateUserInput
): Promise<ActionResponse<UserListItem>> {
    try {
        const admin = await requireDbUser();

        if (admin.role !== UserRole.ADMIN) {
            return createErrorResponse('Unauthorized: Admin access required');
        }

        const { email, firstName, lastName, role, tier } = input;

        // Check if user already exists in database
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return createErrorResponse('User with this email already exists');
        }

        // Check if user already exists in Clerk
        try {
            const clerkUsers = await clerkClient.users.getUserList({
                emailAddress: [email],
            });
            if (clerkUsers.data.length > 0) {
                return createErrorResponse('User with this email already exists in Clerk');
            }
        } catch (error) {
            // Continue if error checking existing users
        }

        // Try to create invitation in Clerk
        let invitation;
        try {
            invitation = await clerkClient.invitations.createInvitation({
                emailAddress: email,
                redirectUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/sign-up`,
                publicMetadata: {
                    firstName,
                    lastName,
                    pendingRole: role,
                    pendingTier: tier,
                },
            });
        } catch (error: any) {
            // If invitation already exists, try to revoke old ones first
            if (error.clerkError && error.errors?.[0]?.code === 'duplicate_record') {
                try {
                    // Get existing invitations
                    const invitations = await clerkClient.invitations.getInvitationList({
                        status: 'pending',
                    });
                    
                    // Revoke any pending invitations for this email
                    for (const inv of invitations.data) {
                        if (inv.emailAddress === email) {
                            await clerkClient.invitations.revokeInvitation(inv.id);
                        }
                    }
                    
                    // Try creating invitation again
                    invitation = await clerkClient.invitations.createInvitation({
                        emailAddress: email,
                        redirectUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/sign-up`,
                        publicMetadata: {
                            firstName,
                            lastName,
                            pendingRole: role,
                            pendingTier: tier,
                        },
                    });
                } catch (retryError: any) {
                    return createErrorResponse(retryError.errors?.[0]?.message || 'Failed to create invitation');
                }
            } else {
                throw error;
            }
        }

        // Create user in database with placeholder clerkId
        // Will be updated when user accepts invitation via webhook
        const dbUser = await prisma.user.create({
            data: {
                clerkId: `pending_${invitation.id}`, // Temporary until user accepts
                email,
                firstName,
                lastName,
                role,
                tier,
                status: UserStatus.ACTIVE,
            },
        });

        revalidatePath('/admin/users');

        return createSuccessResponse(dbUser as UserListItem);
    } catch (error: any) {
        console.error('Error creating user:', error);
        
        // Handle Clerk errors
        if (error.clerkError) {
            const errorMessage = error.errors?.[0]?.message || error.errors?.[0]?.longMessage || 'Failed to send invitation';
            return createErrorResponse(errorMessage);
        }

        return createErrorResponse('Failed to create user');
    }
}

/**
 * Update user role
 * Only updates database (Clerk doesn't need to know about roles)
 */
export async function updateUserRole(
    input: UpdateUserRoleInput
): Promise<ActionResponse<UserListItem>> {
    try {
        const admin = await requireDbUser();

        if (admin.role !== UserRole.ADMIN) {
            return createErrorResponse('Unauthorized: Admin access required');
        }

        const { userId, role } = input;

        // Prevent admin from changing their own role
        if (userId === admin.id) {
            return createErrorResponse('Cannot change your own role');
        }

        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: { role },
        });

        revalidatePath('/admin/users');

        return createSuccessResponse(updatedUser as UserListItem);
    } catch (error) {
        console.error('Error updating user role:', error);
        return createErrorResponse('Failed to update user role');
    }
}

/**
 * Update user tier
 * Only updates database
 */
export async function updateUserTier(
    input: UpdateUserTierInput
): Promise<ActionResponse<UserListItem>> {
    try {
        const admin = await requireDbUser();

        if (admin.role !== UserRole.ADMIN) {
            return createErrorResponse('Unauthorized: Admin access required');
        }

        const { userId, tier } = input;

        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: { tier },
        });

        revalidatePath('/admin/users');

        return createSuccessResponse(updatedUser as UserListItem);
    } catch (error) {
        console.error('Error updating user tier:', error);
        return createErrorResponse('Failed to update user tier');
    }
}

/**
 * Suspend user
 * Bans user in Clerk (prevents login) and marks as suspended in database
 */
export async function suspendUser(
    input: UpdateUserStatusInput
): Promise<ActionResponse<UserListItem>> {
    try {
        const admin = await requireDbUser();

        if (admin.role !== UserRole.ADMIN) {
            return createErrorResponse('Unauthorized: Admin access required');
        }

        const { userId } = input;

        // Prevent admin from suspending themselves
        if (userId === admin.id) {
            return createErrorResponse('Cannot suspend yourself');
        }

        const user = await prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            return createErrorResponse('User not found');
        }

        // Ban user in Clerk
        await clerkClient.users.banUser(user.clerkId);

        // Update status in database
        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: { status: UserStatus.SUSPENDED },
        });

        revalidatePath('/admin/users');

        return createSuccessResponse(updatedUser as UserListItem);
    } catch (error) {
        console.error('Error suspending user:', error);
        return createErrorResponse('Failed to suspend user');
    }
}

/**
 * Unsuspend user
 * Unbans user in Clerk and marks as active in database
 */
export async function unsuspendUser(
    input: UpdateUserStatusInput
): Promise<ActionResponse<UserListItem>> {
    try {
        const admin = await requireDbUser();

        if (admin.role !== UserRole.ADMIN) {
            return createErrorResponse('Unauthorized: Admin access required');
        }

        const { userId } = input;

        const user = await prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            return createErrorResponse('User not found');
        }

        // Unban user in Clerk
        await clerkClient.users.unbanUser(user.clerkId);

        // Update status in database
        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: { status: UserStatus.ACTIVE },
        });

        revalidatePath('/admin/users');

        return createSuccessResponse(updatedUser as UserListItem);
    } catch (error) {
        console.error('Error unsuspending user:', error);
        return createErrorResponse('Failed to unsuspend user');
    }
}

/**
 * Delete user
 * Deletes from Clerk (prevents login) then database (cascade deletes relations)
 */
export async function deleteUser(userId: string): Promise<ActionResponse<void>> {
    try {
        const admin = await requireDbUser();

        if (admin.role !== UserRole.ADMIN) {
            return createErrorResponse('Unauthorized: Admin access required');
        }

        // Prevent admin from deleting themselves
        if (userId === admin.id) {
            return createErrorResponse('Cannot delete yourself');
        }

        const user = await prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            return createErrorResponse('User not found');
        }

        // 1. Delete from Clerk first (if user has accepted invitation)
        if (!user.clerkId.startsWith('pending_')) {
            try {
                await clerkClient.users.deleteUser(user.clerkId);
            } catch (error: any) {
                // If user not found in Clerk, continue with DB deletion
                if (error.status !== 404) {
                    throw error;
                }
            }
        } else {
            // User hasn't accepted invitation yet, revoke invitation
            try {
                const invitationId = user.clerkId.replace('pending_', '');
                await clerkClient.invitations.revokeInvitation(invitationId);
            } catch (error: any) {
                // Invitation might already be expired or revoked, continue
                console.log('Could not revoke invitation:', error.message);
            }
        }

        // 2. Delete from database (cascade deletes usage, unlocks, etc.)
        await prisma.user.delete({
            where: { id: userId },
        });

        revalidatePath('/admin/users');

        return createSuccessResponse(undefined);
    } catch (error) {
        console.error('Error deleting user:', error);
        return createErrorResponse('Failed to delete user');
    }
}
