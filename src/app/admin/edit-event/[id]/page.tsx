
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import EventCreationForm from "@/components/EventCreationForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { events as initialEvents, type Event } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';

const mergeEvents = (initial: Event[], stored: Event[]): Event[] => {
  const eventMap = new Map<string, Event>();
  initial.forEach(event => eventMap.set(event.id, event));
  stored.forEach(event => eventMap.set(event.id, event));
  return Array.from(eventMap.values());
};

export default function EditEventPage() {
    const { id } = useParams();
    const [event, setEvent] = useState<Event | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) {
            const storedEventsString = localStorage.getItem('events');
            const storedEvents: Event[] = storedEventsString ? JSON.parse(storedEventsString) : [];
            const allEvents = mergeEvents(initialEvents, storedEvents);
            const eventToEdit = allEvents.find(e => e.id === id);
            if (eventToEdit) {
                setEvent(eventToEdit);
            }
            setLoading(false);
        }
    }, [id]);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight font-headline">Edit Event</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Event Details</CardTitle>
                    <CardDescription>Update the form below to edit the event.</CardDescription>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="space-y-4">
                            <Skeleton className="h-10 w-1/2" />
                            <Skeleton className="h-24 w-full" />
                            <Skeleton className="h-10 w-full" />
                            <Skeleton className="h-10 w-full" />
                        </div>
                    ) : event ? (
                        <EventCreationForm eventToEdit={event} />
                    ) : (
                        <p>Event not found.</p>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
