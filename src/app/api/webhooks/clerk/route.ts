import { Webhook } from 'svix';
import { headers } from 'next/headers';
import { WebhookEvent } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { UserRole, UserTier, isValidUserRole, isValidUserTier } from '@/lib/types/user.type';
import { CLERK_CONFIG } from '@/lib/config/env';

export async function POST(req: Request) {
    const WEBHOOK_SECRET = CLERK_CONFIG.webhookSecret;

    if (!WEBHOOK_SECRET) {
        throw new Error(
            'Please add CLERK_WEBHOOK_SECRET from Clerk Dashboard to .env or .env.local'
        );
    }

    // Get the headers
    const headerPayload = await headers();
    const svix_id = headerPayload.get('svix-id');
    const svix_timestamp = headerPayload.get('svix-timestamp');
    const svix_signature = headerPayload.get('svix-signature');

    // If there are no headers, error out
    if (!svix_id || !svix_timestamp || !svix_signature) {
        return new Response('Error occured -- no svix headers', {
            status: 400,
        });
    }

    // Get the body
    const payload = await req.json();
    const body = JSON.stringify(payload);

    // Create a new Svix instance with your secret.
    const wh = new Webhook(WEBHOOK_SECRET);

    let evt: WebhookEvent;

    // Verify the payload with the headers
    try {
        evt = wh.verify(body, {
            'svix-id': svix_id,
            'svix-timestamp': svix_timestamp,
            'svix-signature': svix_signature,
        }) as WebhookEvent;
    } catch (err) {
        console.error('Error verifying webhook:', err);
        return new Response('Error occured', {
            status: 400,
        });
    }

    // Get the ID and type
    const { id } = evt.data;
    const eventType = evt.type;

    console.log(`Webhook with and ID of ${id} and type of ${eventType}`);
    console.log('Webhook body:', body);

    if (eventType === 'user.created' || eventType === 'user.updated') {
        const { id, email_addresses, first_name, last_name, public_metadata } =
            evt.data;
        const email = email_addresses[0]?.email_address;

        if (!email) {
            return new Response('Error occured -- no email', {
                status: 400,
            });
        }

        // Check if user exists by email (from admin invitation)
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        // Safely validate and assign role/tier from metadata
        const pendingRole = public_metadata?.pendingRole;
        const pendingTier = public_metadata?.pendingTier;

        const assignedRole = (typeof pendingRole === 'string' && isValidUserRole(pendingRole))
            ? pendingRole
            : UserRole.USER;

        const assignedTier = (typeof pendingTier === 'string' && isValidUserTier(pendingTier))
            ? pendingTier
            : UserTier.FREE;

        if (existingUser && existingUser.clerkId.startsWith('pending_')) {
            // User accepted invitation - update with real Clerk ID
            await prisma.user.update({
                where: { email },
                data: {
                    clerkId: id,
                    firstName: first_name || existingUser.firstName,
                    lastName: last_name || existingUser.lastName,
                    // Keep role and tier from admin-created record
                },
            });
        } else {
            // Regular user signup or update
            await prisma.user.upsert({
                where: { clerkId: id },
                update: {
                    email,
                    firstName: first_name,
                    lastName: last_name,
                },
                create: {
                    clerkId: id,
                    email,
                    firstName: first_name,
                    lastName: last_name,
                    role: assignedRole,
                    tier: assignedTier,
                },
            });
        }
    }

    if (eventType === 'user.deleted') {
        const { id } = evt.data;

        if (id) {
            await prisma.user.delete({
                where: { clerkId: id },
            });
        }
    }

    return new Response('', { status: 200 });
}
