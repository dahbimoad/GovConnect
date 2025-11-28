'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
    getUsers,
    createUser,
    updateUserRole,
    updateUserTier,
    suspendUser,
    unsuspendUser,
    deleteUser,
} from '../actions/user-management';
import type {
    GetUsersParams,
    CreateUserInput,
    UpdateUserRoleInput,
    UpdateUserTierInput,
    UpdateUserStatusInput,
} from '../types/user-management.types';
import { QUERY_STALE_TIME } from '@/lib/constants/query';

/**
 * Hook to fetch users with pagination, search, and filters
 */
export function useUsers(params: GetUsersParams) {
    return useQuery({
        queryKey: ['admin-users', params],
        queryFn: async () => {
            const response = await getUsers(params);
            if (response.status !== 'SUCCESS' || !response.data) {
                throw new Error(response.message || 'Failed to fetch users');
            }
            return response.data;
        },
        staleTime: QUERY_STALE_TIME.MEDIUM,
    });
}

/**
 * Hook to create a new user
 */
export function useCreateUser() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (input: CreateUserInput) => {
            const response = await createUser(input);
            if (response.status !== 'SUCCESS') {
                throw new Error(response.message || 'Failed to create user');
            }
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-users'] });
            toast.success('User created and invitation sent');
        },
        onError: (error: Error) => {
            toast.error(error.message);
        },
    });
}

/**
 * Hook to update user role
 */
export function useUpdateUserRole() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (input: UpdateUserRoleInput) => {
            const response = await updateUserRole(input);
            if (response.status !== 'SUCCESS') {
                throw new Error(response.message || 'Failed to update role');
            }
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-users'] });
            toast.success('User role updated');
        },
        onError: (error: Error) => {
            toast.error(error.message);
        },
    });
}

/**
 * Hook to update user tier
 */
export function useUpdateUserTier() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (input: UpdateUserTierInput) => {
            const response = await updateUserTier(input);
            if (response.status !== 'SUCCESS') {
                throw new Error(response.message || 'Failed to update tier');
            }
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-users'] });
            toast.success('User tier updated');
        },
        onError: (error: Error) => {
            toast.error(error.message);
        },
    });
}

/**
 * Hook to suspend a user
 */
export function useSuspendUser() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (input: UpdateUserStatusInput) => {
            const response = await suspendUser(input);
            if (response.status !== 'SUCCESS') {
                throw new Error(response.message || 'Failed to suspend user');
            }
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-users'] });
            toast.success('User suspended');
        },
        onError: (error: Error) => {
            toast.error(error.message);
        },
    });
}

/**
 * Hook to unsuspend a user
 */
export function useUnsuspendUser() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (input: UpdateUserStatusInput) => {
            const response = await unsuspendUser(input);
            if (response.status !== 'SUCCESS') {
                throw new Error(response.message || 'Failed to unsuspend user');
            }
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-users'] });
            toast.success('User unsuspended');
        },
        onError: (error: Error) => {
            toast.error(error.message);
        },
    });
}

/**
 * Hook to delete a user
 */
export function useDeleteUser() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (userId: string) => {
            const response = await deleteUser(userId);
            if (response.status !== 'SUCCESS') {
                throw new Error(response.message || 'Failed to delete user');
            }
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-users'] });
            toast.success('User deleted');
        },
        onError: (error: Error) => {
            toast.error(error.message);
        },
    });
}
