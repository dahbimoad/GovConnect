'use client';

import { useState } from 'react';
import { Edit } from 'lucide-react';
import { UserRole, UserTier } from '@prisma/client';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useUpdateUserRole, useUpdateUserTier } from '../hooks/use-users';
import type { UserListItem } from '../types/user-management.types';

interface EditUserDialogProps {
    user: UserListItem;
    disabled?: boolean;
}

export function EditUserDialog({ user, disabled = false }: EditUserDialogProps) {
    const [open, setOpen] = useState(false);
    const [role, setRole] = useState<UserRole>(user.role);
    const [tier, setTier] = useState<UserTier>(user.tier);

    const updateRoleMutation = useUpdateUserRole();
    const updateTierMutation = useUpdateUserTier();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const promises = [];

        // Only update if changed
        if (role !== user.role) {
            promises.push(
                updateRoleMutation.mutateAsync({
                    userId: user.id,
                    role,
                })
            );
        }

        if (tier !== user.tier) {
            promises.push(
                updateTierMutation.mutateAsync({
                    userId: user.id,
                    tier,
                })
            );
        }

        if (promises.length > 0) {
            Promise.all(promises).then(() => {
                setOpen(false);
            });
        } else {
            setOpen(false);
        }
    };

    const isLoading = updateRoleMutation.isPending || updateTierMutation.isPending;

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="sm" className="w-full justify-start" disabled={disabled}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[400px]">
                <form onSubmit={handleSubmit}>
                    <DialogHeader>
                        <DialogTitle>Edit User</DialogTitle>
                        <DialogDescription>
                            Update {user.email}&apos;s role and tier.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="role">Role</Label>
                            <Select value={role} onValueChange={(val) => setRole(val as UserRole)}>
                                <SelectTrigger id="role">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value={UserRole.USER}>User</SelectItem>
                                    <SelectItem value={UserRole.ADMIN}>Admin</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        {role !== UserRole.ADMIN && (
                            <div className="grid gap-2">
                                <Label htmlFor="tier">Tier</Label>
                                <Select value={tier} onValueChange={(val) => setTier(val as UserTier)}>
                                    <SelectTrigger id="tier">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value={UserTier.FREE}>Free</SelectItem>
                                        <SelectItem value={UserTier.PRO}>Pro</SelectItem>
                                        <SelectItem value={UserTier.ENTERPRISE}>Enterprise</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                    </div>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setOpen(false)}
                            disabled={isLoading}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
