'use client';

import { useState } from 'react';
import { MoreVertical, Ban, CheckCircle, Trash2 } from 'lucide-react';
import { UserStatus } from '@prisma/client';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { useSuspendUser, useUnsuspendUser, useDeleteUser } from '../hooks/use-users';
import { useDbUser } from '@/hooks/use-db-user';
import { EditUserDialog } from './edit-user-dialog';
import type { UserListItem } from '../types/user-management.types';

interface UserActionsDropdownProps {
    user: UserListItem;
}

export function UserActionsDropdown({ user }: UserActionsDropdownProps) {
    const { data: currentUser } = useDbUser();
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [showSuspendDialog, setShowSuspendDialog] = useState(false);

    const suspendMutation = useSuspendUser();
    const unsuspendMutation = useUnsuspendUser();
    const deleteMutation = useDeleteUser();

    const handleSuspend = () => {
        suspendMutation.mutate(
            { userId: user.id, status: UserStatus.SUSPENDED },
            {
                onSuccess: () => setShowSuspendDialog(false),
            }
        );
    };

    const handleUnsuspend = () => {
        unsuspendMutation.mutate({ userId: user.id, status: UserStatus.ACTIVE });
    };

    const handleDelete = () => {
        deleteMutation.mutate(user.id, {
            onSuccess: () => setShowDeleteDialog(false),
        });
    };

    const isSuspended = user.status === UserStatus.SUSPENDED;
    const isCurrentUser = currentUser?.id === user.id;

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" disabled={isCurrentUser}>
                        <MoreVertical className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <EditUserDialog user={user} disabled={isCurrentUser} />
                    <DropdownMenuSeparator />
                    {isSuspended ? (
                        <DropdownMenuItem onClick={handleUnsuspend} disabled={isCurrentUser}>
                            <CheckCircle className="mr-2 h-4 w-4" />
                            Unsuspend
                        </DropdownMenuItem>
                    ) : (
                        <DropdownMenuItem onClick={() => setShowSuspendDialog(true)} disabled={isCurrentUser}>
                            <Ban className="mr-2 h-4 w-4" />
                            Suspend
                        </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                        onClick={() => setShowDeleteDialog(true)}
                        className="text-destructive"
                        disabled={isCurrentUser}
                    >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            {/* Suspend Confirmation Dialog */}
            <AlertDialog open={showSuspendDialog} onOpenChange={setShowSuspendDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Suspend User</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to suspend {user.email}? They will not be able to
                            log in until unsuspended.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={suspendMutation.isPending}>
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleSuspend}
                            disabled={suspendMutation.isPending}
                            className="bg-destructive hover:bg-destructive/90"
                        >
                            {suspendMutation.isPending ? 'Suspending...' : 'Suspend'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete User</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete {user.email}? This action cannot be
                            undone. All user data including usage history and unlocks will be
                            permanently deleted.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={deleteMutation.isPending}>
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            disabled={deleteMutation.isPending}
                            className="bg-destructive hover:bg-destructive/90"
                        >
                            {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
