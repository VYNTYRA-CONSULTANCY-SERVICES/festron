"use server";
import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import * as schema from '@/db/schema';
import type { Event } from '@/lib/data';
import { eq } from 'drizzle-orm';

// Connect to Cloudflare D1 (via libSQL HTTP proxy) in production, or a local SQLite file in development.
const client = createClient({
  url: process.env.DATABASE_URL || 'file:local.db',
  authToken: process.env.DATABASE_AUTH_TOKEN,
});

export const dbInstance = drizzle(client, { schema });

// --- SQL QUERY ADAPTERS (Using Drizzle ORM) ---

export const db = {
    // Fetches from Events Table
    getEvents: async (): Promise<Event[]> => {
        return await dbInstance.select().from(schema.events);
    },

    getEventById: async (id: string): Promise<Event | undefined> => {
        const result = await dbInstance.select().from(schema.events).where(eq(schema.events.id, id));
        return result[0];
    },

    createEvent: async (event: Event): Promise<Event> => {
        await dbInstance.insert(schema.events).values(event);
        return event;
    },

    deleteEvent: async (id: string): Promise<boolean> => {
        const result = await dbInstance.delete(schema.events).where(eq(schema.events.id, id)).returning();
        return result.length > 0;
    },

    // Fetches from Registrations Table
    getRegistrationsByUser: async (userId: string) => {
        return await dbInstance.select().from(schema.registrations).where(eq(schema.registrations.userId, userId));
    },

    getAllRegistrations: async () => {
        return await dbInstance.select().from(schema.registrations);
    },

    createRegistration: async (registration: any) => {
        await dbInstance.insert(schema.registrations).values(registration);
        return registration;
    },

    deleteRegistration: async (id: string) => {
        const result = await dbInstance.delete(schema.registrations).where(eq(schema.registrations.id, id)).returning();
        return result.length > 0;
    },

    // Fetches from Users Table
    getAllUsers: async () => {
        return await dbInstance.select().from(schema.users);
    },

    getUserRole: async (uid: string): Promise<string> => {
        const result = await dbInstance.select().from(schema.users).where(eq(schema.users.id, uid));
        return result.length > 0 ? result[0].role : 'user';
    },

    updateUserRole: async (uid: string, newRole: string) => {
        // Upsert logic (insert if not exists, otherwise update)
        const existing = await dbInstance.select().from(schema.users).where(eq(schema.users.id, uid));
        if (existing.length > 0) {
            await dbInstance.update(schema.users).set({ role: newRole }).where(eq(schema.users.id, uid));
        } else {
            await dbInstance.insert(schema.users).values({
                id: uid,
                name: 'New User',
                email: 'no-email@placeholder.com',
                role: newRole
            });
        }
        return true;
    }
};
