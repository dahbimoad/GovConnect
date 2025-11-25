import { UserRole, UserTier, UserStatus } from '@prisma/client';

export interface UserListItem {
    id: string;
    clerkId: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    role: UserRole;
    tier: UserTier;
    status: UserStatus;
    createdAt: Date;
    updatedAt: Date;
}

export interface GetUsersParams {
    page: number;
    pageSize: number;
    search?: string;
    role?: UserRole;
    tier?: UserTier;
    status?: UserStatus;
    sortBy?: 'createdAt' | 'email' | 'role' | 'tier';
    sortOrder?: 'asc' | 'desc';
}

export interface GetUsersResponse {
    users: UserListItem[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
}

export interface CreateUserInput {
    email: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    tier: UserTier;
}

export interface UpdateUserRoleInput {
    userId: string;
    role: UserRole;
}

export interface UpdateUserTierInput {
    userId: string;
    tier: UserTier;
}

export interface UpdateUserStatusInput {
    userId: string;
    status: UserStatus;
}
