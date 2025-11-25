import { NextResponse } from 'next/server';
import { getOrCreateDbUser } from '@/lib/auth/user';

/**
 * GET /api/user/me
 * Returns current authenticated user from database
 * Used by client components to get user role and tier
 */
export async function GET() {
    try {
        const user = await getOrCreateDbUser();

        if (!user) {
            return NextResponse.json(
                { error: 'Not authenticated' },
                { status: 401 }
            );
        }

        // Return sanitized user data (exclude sensitive fields if any)
        return NextResponse.json({
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
            tier: user.tier,
            createdAt: user.createdAt,
        });
    } catch (error) {
        console.error('Error fetching user:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
