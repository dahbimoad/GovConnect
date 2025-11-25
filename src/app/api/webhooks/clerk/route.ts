import { Webhook } from 'svix';
import { headers } from 'next/headers';
import { WebhookEvent } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { UserRole, UserTier } from '@/lib/types/user.type';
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

        // Map role from metadata if valid, otherwise default to USER
        let role: UserRole = UserRole.USER;
        if (
            public_metadata?.role &&
            (public_metadata.role === 'ADMIN' || public_metadata.role === 'USER')
        ) {
            role = public_metadata.role as UserRole;
        }

        await prisma.user.upsert({
            where: { clerkId: id },
            update: {
                email,
                firstName: first_name,
                lastName: last_name,
                role: role, // Sync role from Clerk metadata
            },
            create: {
                clerkId: id,
                email,
                firstName: first_name,
                lastName: last_name,
                role: role,
                tier: UserTier.FREE,
            },
        });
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
