
"use client";

import { useEffect, useState } from 'react';
import { events as initialEvents, type Event } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import EventPopularityChart from '@/components/charts/EventPopularityChart';
import RevenueChart from '@/components/charts/RevenueChart';
import RegistrationsChart from '@/components/charts/RegistrationsChart';
import { Skeleton } from '@/components/ui/skeleton';

const mergeEvents = (initial: Event[], stored: Event[]): Event[] => {
  const eventMap = new Map<string, Event>();
  initial.forEach(event => eventMap.set(event.id, event));
  stored.forEach(event => eventMap.set(event.id, event));
  return Array.from(eventMap.values()).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
};

type Registration = {
    eventId: string;
    userName: string;
    transactionId?: string;
};

export default function AnalyticsPage() {
    const [events, setEvents] = useState<Event[]>([]);
    const [registrations, setRegistrations] = useState<Registration[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedEventsString = localStorage.getItem('events');
        const storedEvents: Event[] = storedEventsString ? JSON.parse(storedEventsString) : [];
        const allEvents = mergeEvents(initialEvents, storedEvents);
        
        const storedRegistrations: Registration[] = JSON.parse(localStorage.getItem('registrations') || '[]');
        setEvents(allEvents);
        setRegistrations(storedRegistrations);
        setLoading(false);
    }, []);

    if (loading) {
        return (
             <div className="space-y-6">
                <h1 className="text-3xl font-bold tracking-tight font-headline">Event Analytics</h1>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                    <Card className="lg:col-span-4">
                        <CardHeader>
                            <Skeleton className="h-6 w-1/3" />
                            <Skeleton className="h-4 w-1/2" />
                        </CardHeader>
                        <CardContent>
                             <Skeleton className="h-[250px] w-full" />
                        </CardContent>
                    </Card>
                    <Card className="lg:col-span-3">
                        <CardHeader>
                             <Skeleton className="h-6 w-1/3" />
                             <Skeleton className="h-4 w-1/2" />
                        </CardHeader>
                        <CardContent>
                            <Skeleton className="h-[250px] w-full" />
                        </CardContent>
                    </Card>
                </div>
                 <Card>
                    <CardHeader>
                        <Skeleton className="h-6 w-1/4" />
                        <Skeleton className="h-4 w-1/3" />
                    </CardHeader>
                    <CardContent>
                        <Skeleton className="h-[250px] w-full" />
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight font-headline">Event Analytics</h1>
            
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <Card className="lg:col-span-4">
                    <CardHeader>
                        <CardTitle>Revenue Over Time</CardTitle>
                        <CardDescription>Cumulative revenue generated from paid events.</CardDescription>
                    </CardHeader>
                    <CardContent className="pl-2">
                        <RevenueChart events={events} registrations={registrations} />
                    </CardContent>
                </Card>
                <Card className="lg:col-span-3">
                    <CardHeader>
                        <CardTitle>Event Popularity by Category</CardTitle>
                        <CardDescription>Distribution of event types across all created events.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <EventPopularityChart events={events} />
                    </CardContent>
                </Card>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Registrations per Event</CardTitle>
                    <CardDescription>Number of users registered for each upcoming event.</CardDescription>
                </CardHeader>
                <CardContent>
                    <RegistrationsChart events={events} registrations={registrations} />
                </CardContent>
            </Card>
        </div>
    );
}
