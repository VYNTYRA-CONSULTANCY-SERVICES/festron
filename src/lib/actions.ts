"use server";

import { db } from './db';
import type { Event } from '@/lib/data';

// Events
export async function fetchEvents(): Promise<Event[]> {
    return await db.getEvents();
}

export async function fetchEventById(id: string): Promise<Event | undefined> {
    return await db.getEventById(id);
}

export async function createEventAction(event: Event): Promise<Event> {
    return await db.createEvent(event);
}

export async function deleteEventAction(id: string): Promise<boolean> {
    return await db.deleteEvent(id);
}

// Registrations
export async function fetchAllRegistrations() {
    return await db.getAllRegistrations();
}

export async function fetchRegistrationsByUser(userId: string) {
    return await db.getRegistrationsByUser(userId);
}

export async function createRegistrationAction(registration: any) {
    return await db.createRegistration(registration);
}

export async function deleteRegistrationAction(id: string) {
    return await db.deleteRegistration(id);
}

// Users
export async function fetchAllUsers() {
    return await db.getAllUsers();
}

export async function fetchUserRole(uid: string): Promise<string> {
    return await db.getUserRole(uid);
}

export async function updateUserRoleAction(uid: string, newRole: string): Promise<boolean> {
    return await db.updateUserRole(uid, newRole);
}
