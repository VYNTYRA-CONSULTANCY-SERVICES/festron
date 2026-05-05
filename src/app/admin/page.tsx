
"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Event } from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MoreHorizontal, Ticket, Users, Wallet } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import EventCard from '@/components/EventCard';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { fetchEvents, fetchAllRegistrations, deleteEventAction } from '@/lib/actions';
import { useAuth } from '@/contexts/AuthContext';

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


export default function AdminDashboardPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [eventToDelete, setEventToDelete] = useState<Event | null>(null);
  const { toast } = useToast();
  const router = useRouter();
  const { user, role, loading: authLoading } = useAuth();

  useEffect(() => {
    if (authLoading) return;
    
    if (role !== 'organizer' && role !== 'admin') {
      router.push('/dashboard');
      return;
    }

    const fetchData = async () => {
      // In a real app, fetchEvents() would filter by organizer_id
      const allEvents = await fetchEvents();
      setEvents(allEvents);
      
      const allRegistrations = await fetchAllRegistrations();
      setRegistrations(allRegistrations);
    };

    fetchData();
  }, [user, role, authLoading, router]);

  const totalRegistrations = registrations.length;
  const totalRevenue = events.reduce((acc, event) => {
    if (!event.isFree) {
      const eventRegistrations = registrations.filter(r => r.eventId === event.id).length;
      return acc + (event.price || 0) * eventRegistrations;
    }
    return acc;
  }, 0);


  const handleViewDetails = (event: Event) => {
    setSelectedEvent(event);
  };
  
  const handleDeleteClick = (event: Event) => {
    setEventToDelete(event);
  };

  const handleDeleteConfirm = async () => {
    if (!eventToDelete) return;

    await deleteEventAction(eventToDelete.id);
    
    setEvents(events.filter(e => e.id !== eventToDelete.id));

    toast({
      title: "Event Deleted",
      description: `"${eventToDelete.title}" has been successfully deleted from the database.`,
    });

    setEventToDelete(null);
  };


  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight font-headline text-primary">Organizer Dashboard</h1>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Events</CardTitle>
            <Ticket className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{events.length}</div>
            <p className="text-xs text-muted-foreground">events managed on the platform</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Registrations</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{totalRegistrations}</div>
            <p className="text-xs text-muted-foreground">across all events</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalRevenue.toLocaleString('en-IN')}</div>
            <p className="text-xs text-muted-foreground">from paid events</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
            <div className="flex items-center justify-between">
                <div>
                    <CardTitle>Event Management</CardTitle>
                    <CardDescription>Oversee and manage all events.</CardDescription>
                </div>
                <Button asChild><Link href="/admin/create-event">Create New Event</Link></Button>
            </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Event</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="text-center">Date</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {events.map((event) => (
                <TableRow key={event.id}>
                  <TableCell className="font-medium">{event.title}</TableCell>
                  <TableCell>
                    <Badge variant={new Date(event.date) >= new Date() ? 'outline' : 'secondary'}>
                        {new Date(event.date) >= new Date() ? 'Upcoming' : 'Finished'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">{event.isFree ? 'Free' : `₹${event.price?.toFixed(2)}`}</TableCell>
                  <TableCell className="text-center">{new Date(event.date).toLocaleDateString('en-CA')}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button aria-haspopup="true" size="icon" variant="ghost">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Toggle menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onSelect={() => setTimeout(() => handleViewDetails(event), 100)}>View Preview</DropdownMenuItem>
                         <DropdownMenuItem onSelect={() => router.push(`/admin/registrations/${event.id}`)}>View Registrations</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onSelect={() => router.push(`/admin/edit-event/${event.id}`)}>Edit</DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => setTimeout(() => handleDeleteClick(event), 100)} className="text-destructive focus:text-destructive-foreground focus:bg-destructive">Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

       {selectedEvent && (
        <Dialog open={!!selectedEvent} onOpenChange={(isOpen) => !isOpen && setSelectedEvent(null)}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle>Event Preview</DialogTitle>
              <DialogDescription>This is how users will see the event card.</DialogDescription>
            </DialogHeader>
            <div className="py-4">
                <EventCard event={selectedEvent} />
            </div>
          </DialogContent>
        </Dialog>
      )}

      <AlertDialog open={!!eventToDelete} onOpenChange={(isOpen) => !isOpen && setEventToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the event
              <span className="font-semibold"> "{eventToDelete?.title}"</span>.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
