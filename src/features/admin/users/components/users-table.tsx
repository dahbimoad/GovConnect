'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import { UserRole, UserTier, UserStatus } from '@prisma/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useUsers } from '../hooks/use-users';
import { useDbUser } from '@/hooks/use-db-user';
import { UserRoleBadge } from './user-role-badge';
import { UserTierBadge } from './user-tier-badge';
import { UserStatusBadge } from './user-status-badge';
import { UserActionsDropdown } from './user-actions-dropdown';
import { CreateUserDialog } from './create-user-dialog';
import { cn } from '@/lib/utils';

export function UsersTable() {
    const { data: currentUser } = useDbUser();
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState<UserRole | 'ALL'>('ALL');
    const [tierFilter, setTierFilter] = useState<UserTier | 'ALL'>('ALL');
    const [statusFilter, setStatusFilter] = useState<UserStatus | 'ALL'>('ALL');

    const pageSize = 10;

    const { data, isLoading, error } = useUsers({
        page,
        pageSize,
        search: search || undefined,
        role: roleFilter !== 'ALL' ? roleFilter : undefined,
        tier: tierFilter !== 'ALL' ? tierFilter : undefined,
        status: statusFilter !== 'ALL' ? statusFilter : undefined,
    });

    const handleSearchChange = (value: string) => {
        setSearch(value);
        setPage(1); // Reset to first page on search
    };

    const handleRoleFilterChange = (value: string) => {
        setRoleFilter(value as UserRole | 'ALL');
        setPage(1);
    };

    const handleTierFilterChange = (value: string) => {
        setTierFilter(value as UserTier | 'ALL');
        setPage(1);
    };

    const handleStatusFilterChange = (value: string) => {
        setStatusFilter(value as UserStatus | 'ALL');
        setPage(1);
    };

    return (
        <div className="space-y-4">
            {/* Filters and Actions */}
            <div className="flex flex-col gap-4">
                {/* Search Bar */}
                <div className="relative w-full">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                    <Input
                        placeholder="Search by email or name..."
                        value={search}
                        onChange={(e) => handleSearchChange(e.target.value)}
                        className="pl-10"
                        aria-label="Search users by email or name"
                        role="searchbox"
                        type="search"
                    />
                </div>
                
                {/* Filters and Add Button */}
                <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between">
                    <div className="flex gap-2 flex-wrap sm:flex-nowrap">
                        <Select value={roleFilter} onValueChange={handleRoleFilterChange}>
                            <SelectTrigger className="w-full sm:w-[130px]" aria-label="Filter by user role">
                                <SelectValue placeholder="Role" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="ALL">All Roles</SelectItem>
                                <SelectItem value={UserRole.USER}>User</SelectItem>
                                <SelectItem value={UserRole.ADMIN}>Admin</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select value={tierFilter} onValueChange={handleTierFilterChange}>
                            <SelectTrigger className="w-full sm:w-[130px]" aria-label="Filter by subscription tier">
                                <SelectValue placeholder="Tier" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="ALL">All Tiers</SelectItem>
                                <SelectItem value={UserTier.FREE}>Free</SelectItem>
                                <SelectItem value={UserTier.PRO}>Pro</SelectItem>
                                <SelectItem value={UserTier.ENTERPRISE}>Enterprise</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select value={statusFilter} onValueChange={handleStatusFilterChange}>
                            <SelectTrigger className="w-full sm:w-[130px]" aria-label="Filter by user status">
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="ALL">All Status</SelectItem>
                                <SelectItem value={UserStatus.ACTIVE}>Active</SelectItem>
                                <SelectItem value={UserStatus.SUSPENDED}>Suspended</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="w-full sm:w-auto">
                        <CreateUserDialog />
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Email</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Role</TableHead>
                            <TableHead>Tier</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Joined</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={7}>
                                    <div className="flex items-center justify-center py-8">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : error ? (
                            <TableRow>
                                <TableCell colSpan={7} className="text-center text-destructive">
                                    Error loading users. Please try again.
                                </TableCell>
                            </TableRow>
                        ) : !data || data.users.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} className="h-40 text-center">
                                    <div className="flex flex-col items-center justify-center">
                                        <p className="text-muted-foreground">
                                            {search || roleFilter !== 'ALL' || tierFilter !== 'ALL' || statusFilter !== 'ALL'
                                                ? 'No users found matching your filters'
                                                : 'No users yet'}
                                        </p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            data.users.map((user) => {
                                const isCurrentUser = currentUser?.id === user.id;
                                return (
                                    <TableRow 
                                        key={user.id}
                                        className={cn(
                                            "transition-colors hover:bg-muted/50",
                                            isCurrentUser && "bg-primary/10 hover:bg-primary/15 border-l-4 border-l-primary shadow-sm"
                                        )}
                                    >
                                        <TableCell className={cn("font-medium", isCurrentUser && "font-semibold")}>
                                            <div className="flex items-center gap-2">
                                                {user.email}
                                                {isCurrentUser && (
                                                    <span className="inline-flex items-center rounded-full bg-primary/20 px-2 py-0.5 text-xs font-semibold text-primary">
                                                        You
                                                    </span>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            {user.firstName && user.lastName
                                                ? `${user.firstName} ${user.lastName}`
                                                : '-'}
                                        </TableCell>
                                        <TableCell>
                                            <UserRoleBadge role={user.role} />
                                        </TableCell>
                                        <TableCell>
                                            {user.role === UserRole.ADMIN ? (
                                                <span className="text-xs text-muted-foreground">N/A</span>
                                            ) : (
                                                <UserTierBadge tier={user.tier} />
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <UserStatusBadge status={user.status} />
                                        </TableCell>
                                        <TableCell>
                                            {new Date(user.createdAt).toLocaleDateString()}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <UserActionsDropdown user={user} />
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination */}
            {data && data.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={page === 1}
                    >
                        Previous
                    </Button>
                    <span className="text-sm text-muted-foreground">
                        Page {page} of {data.totalPages}
                    </span>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                        disabled={page === data.totalPages}
                    >
                        Next
                    </Button>
                </div>
            )}
        </div>
    );
}
