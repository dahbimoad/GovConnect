'use client';

import { useState } from 'react';
import { UserPlus } from 'lucide-react';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useCreateUser } from '../hooks/use-users';

export function CreateUserDialog() {
    const [open, setOpen] = useState(false);
    const [email, setEmail] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [role, setRole] = useState<UserRole>(UserRole.USER);
    const [tier, setTier] = useState<UserTier>(UserTier.FREE);

    const createUserMutation = useCreateUser();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        createUserMutation.mutate(
            {
                email,
                firstName,
                lastName,
                role,
                tier,
            },
            {
                onSuccess: () => {
                    setOpen(false);
                    // Reset form
                    setEmail('');
                    setFirstName('');
                    setLastName('');
                    setRole(UserRole.USER);
                    setTier(UserTier.FREE);
                },
            }
        );
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Add User
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <form onSubmit={handleSubmit}>
                    <DialogHeader>
                        <DialogTitle>Create New User</DialogTitle>
                        <DialogDescription>
                            Add a new user and send them an invitation email.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="email">Email *</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="user@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="firstName">First Name *</Label>
                                <Input
                                    id="firstName"
                                    placeholder="John"
                                    value={firstName}
                                    onChange={(e) => setFirstName(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="lastName">Last Name *</Label>
                                <Input
                                    id="lastName"
                                    placeholder="Doe"
                                    value={lastName}
                                    onChange={(e) => setLastName(e.target.value)}
                                    required
                                />
                            </div>
                        </div>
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
                            disabled={createUserMutation.isPending}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={createUserMutation.isPending}>
                            {createUserMutation.isPending ? 'Creating...' : 'Create User'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
