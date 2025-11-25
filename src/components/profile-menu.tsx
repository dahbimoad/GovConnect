'use client';

import { useUser, useClerk } from '@clerk/nextjs';
import { LogOutIcon, UserIcon } from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function ProfileMenu() {
    const { user, isLoaded } = useUser();
    const { signOut } = useClerk();

    const handleLogout = () => {
        signOut({ redirectUrl: '/' });
    };

    if (!isLoaded) {
        return (
            <Button
                variant="ghost"
                className="size-10 justify-center gap-2 transition-all rounded-lg duration-300"
                disabled
            >
                <UserIcon className="size-4" />
            </Button>
        );
    }

    if (!user) {
        return null;
    }

    const userInitials = user.firstName 
        ? user.firstName.charAt(0).toUpperCase() 
        : user.emailAddresses[0]?.emailAddress.charAt(0).toUpperCase() || 'U';

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    className="size-10 justify-center gap-2 transition-all rounded-lg duration-300 hover:bg-brand/10 hover:text-brand border hover:border-brand"
                >
                    <UserIcon className="size-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="end">
                <DropdownMenuLabel className="flex w-fit items-center gap-2">
                    <Avatar className="size-8 bg-card">
                        <AvatarImage src={user.imageUrl} alt={user.firstName || 'User'} />
                        <AvatarFallback className="uppercase text-brand-foreground">
                            {userInitials}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                        <span className="text-sm">
                            {user.firstName || user.emailAddresses[0]?.emailAddress}
                        </span>
                        <span className="text-xs text-muted-foreground/50">
                            {user.publicMetadata?.tier as string || 'FREE'}
                        </span>
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                    className="group flex cursor-pointer items-center gap-1.5 focus:bg-error focus:text-error-foreground"
                    onClick={handleLogout}
                >
                    <LogOutIcon className="size-3 group-hover:text-error-foreground" />
                    Logout
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
