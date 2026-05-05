
"use client";

import { useEffect, useState } from 'react';
import { events as initialEvents, type Event } from '@/lib/data';
import EventCard from '@/components/EventCard';
import { Ticket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

type Registration = {
    eventId: string;
    userName: string;
    transactionId?: string;
}

const mergeEvents = (initial: Event[], stored: Event[]): Event[] => {
  const eventMap = new Map<string, Event>();
  initial.forEach(event => eventMap.set(event.id, event));
  stored.forEach(event => eventMap.set(event.id, event));
  return Array.from(eventMap.values());
};

export default function MyRegistrationsPage() {
  const [registeredEvents, setRegisteredEvents] = useState<Event[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const userName = localStorage.getItem('userName');
    const storedRegistrations: Registration[] = JSON.parse(localStorage.getItem('registrations') || '[]');
    const storedEventsString = localStorage.getItem('events');
    const storedEvents: Event[] = storedEventsString ? JSON.parse(storedEventsString) : [];
    const allEvents = mergeEvents(initialEvents, storedEvents);
    
    // Filter registrations for the current user
    const userRegistrations = storedRegistrations.filter(r => r.userName === userName);
    
    const userEvents = allEvents.filter((event: Event) => userRegistrations.some(r => r.eventId === event.id));
    
    setRegisteredEvents(userEvents);
    setRegistrations(userRegistrations);
    setIsLoading(false);
  }, []);

  const getTransactionId = (eventId: string) => {
      const registration = registrations.find(r => r.eventId === eventId);
      return registration?.transactionId || 'N/A';
  }

  if (isLoading) {
    return (
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-headline mb-6">My Registrations</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => <EventCard key={i} event={{} as Event} />)}
        </div>
      </div>
    );
  }

  const upcomingEvents = registeredEvents.filter(e => new Date(e.date) >= new Date());
  const pastEvents = registeredEvents.filter(e => new Date(e.date) < new Date());

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold tracking-tight font-headline">My Registrations</h1>
      
      {registeredEvents.length > 0 ? (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-semibold mb-4">Upcoming Events</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {upcomingEvents.map((event) => (
                    <EventCard key={event.id} event={event} />
                ))}
                </div>
                 {upcomingEvents.length === 0 && <p className="text-muted-foreground">You have no upcoming registered events.</p>}
            </div>

            <div>
                <h2 className="text-2xl font-semibold mb-4">Past Registrations</h2>
                <Card>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Event</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Location</TableHead>
                                    <TableHead className="text-right">Transaction ID</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {pastEvents.map((event) => (
                                <TableRow key={event.id}>
                                    <TableCell className="font-medium">{event.title}</TableCell>
                                    <TableCell>{new Date(event.date).toLocaleDateString()}</TableCell>
                                    <TableCell>{event.location}</TableCell>
                                    <TableCell className="text-right font-mono text-xs">{getTransactionId(event.id)}</TableCell>
                                </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                         {pastEvents.length === 0 && <div className="p-6 text-center text-muted-foreground">No past registrations found.</div>}
                    </CardContent>
                </Card>
            </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center py-20 border-2 border-dashed rounded-lg bg-card">
            <Ticket className="h-16 w-16 text-muted-foreground" />
            <h2 className="mt-4 text-2xl font-semibold">No Registrations Yet</h2>
            <p className="mt-2 text-muted-foreground">You haven't registered for any events.</p>
            <Button asChild className="mt-6">
              <Link href="/dashboard">Browse Events</Link>
            </Button>
        </div>
      )}
    </div>
  );
}
