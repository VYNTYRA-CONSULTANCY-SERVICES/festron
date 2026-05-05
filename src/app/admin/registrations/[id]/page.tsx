
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { events as initialEvents, type Event } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { User, Hash, Search, Download, CheckCircle, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { MoreHorizontal } from "lucide-react";


type RegistrationStatus = 'pending' | 'approved' | 'rejected';

type Registration = {
    eventId: string;
    userName: string;
    transactionId?: string;
    status: RegistrationStatus;
    attended: boolean;
};

const mergeEvents = (initial: Event[], stored: Event[]): Event[] => {
  const eventMap = new Map<string, Event>();
  initial.forEach(event => eventMap.set(event.id, event));
  stored.forEach(event => eventMap.set(event.id, event));
  return Array.from(eventMap.values());
};


export default function EventRegistrationsPage() {
    const { id: eventId } = useParams();
    const [event, setEvent] = useState<Event | null>(null);
    const [registrations, setRegistrations] = useState<Registration[]>([]);
    const [filteredRegistrations, setFilteredRegistrations] = useState<Registration[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const { toast } = useToast();

    const fetchRegistrations = () => {
        if (eventId) {
            const storedEventsString = localStorage.getItem('events');
            const storedEvents: Event[] = storedEventsString ? JSON.parse(storedEventsString) : [];
            const allEvents = mergeEvents(initialEvents, storedEvents);
            const currentEvent = allEvents.find(e => e.id === eventId);
            setEvent(currentEvent || null);

            const storedRegistrationsString = localStorage.getItem('registrations');
            const allRegistrations: any[] = storedRegistrationsString ? JSON.parse(storedRegistrationsString) : [];
            
            const eventRegistrations = allRegistrations
                .filter(r => r.eventId === eventId)
                .map(r => ({
                    ...r,
                    status: r.status || 'approved', // Default to approved if status is not set
                    attended: r.attended || false, // Default to not attended
                }));

            setRegistrations(eventRegistrations);
            setFilteredRegistrations(eventRegistrations);
            
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRegistrations();
    }, [eventId]);

    useEffect(() => {
        const results = registrations.filter(reg =>
            reg.userName && reg.userName.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredRegistrations(results);
    }, [searchTerm, registrations]);

    const updateRegistration = (userName: string, updatedData: Partial<Registration>) => {
        const updatedRegistrations = registrations.map(reg =>
            reg.userName === userName && reg.eventId === eventId
                ? { ...reg, ...updatedData }
                : reg
        );
        
        // Update all registrations in localStorage
        const storedRegistrationsString = localStorage.getItem('registrations');
        const allRegistrations: Registration[] = storedRegistrationsString ? JSON.parse(storedRegistrationsString) : [];
        const otherRegistrations = allRegistrations.filter(r => r.eventId !== eventId);
        const newAllRegistrations = [...otherRegistrations, ...updatedRegistrations];

        localStorage.setItem('registrations', JSON.stringify(newAllRegistrations));
        setRegistrations(updatedRegistrations);

        toast({
            title: "Update Successful",
            description: `Registration for ${userName} has been updated.`,
        });
    };

    const handleStatusChange = (userName: string, status: RegistrationStatus) => {
        updateRegistration(userName, { status });
    };

    const handleAttendanceChange = (userName: string, attended: boolean) => {
        updateRegistration(userName, { attended });
    };

    const downloadPDF = () => {
        const doc = new jsPDF();
        
        doc.setFontSize(18);
        doc.text(`Registrations for: ${event?.title}`, 14, 22);
        doc.setFontSize(11);
        doc.setTextColor(100);
        doc.text(`Date: ${new Date().toLocaleDateString()}`, 14, 30);

        const tableColumn = ["User Name", "Status", "Attended", "Transaction ID"];
        const tableRows: any[] = [];

        filteredRegistrations.forEach(reg => {
            const registrationData = [
                reg.userName,
                reg.status.charAt(0).toUpperCase() + reg.status.slice(1),
                reg.attended ? 'Yes' : 'No',
                reg.transactionId || 'N/A'
            ];
            if (event?.isFree) {
                registrationData.pop(); // Remove transaction ID for free events
            }
            tableRows.push(registrationData);
        });
        
        const finalTableColumn = event?.isFree ? tableColumn.slice(0, -1) : tableColumn;

        (doc as any).autoTable({
            startY: 38,
            head: [finalTableColumn],
            body: tableRows,
            theme: 'striped',
            headStyles: { fillColor: [22, 163, 74] },
        });
        
        doc.save(`${event?.title}_registrations.pdf`);
    };

    if (loading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-8 w-1/2" />
                <Card>
                    <CardHeader>
                        <Skeleton className="h-6 w-1/4" />
                        <Skeleton className="h-4 w-1/3" />
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <Skeleton className="h-10 w-full" />
                            <Skeleton className="h-10 w-full" />
                            <Skeleton className="h-10 w-full" />
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }
    
    if (!event) {
        return <div>Event not found.</div>;
    }

    const getStatusBadge = (status: RegistrationStatus) => {
        switch (status) {
            case 'approved':
                return <Badge variant="outline" className="text-green-600 border-green-600">Approved</Badge>;
            case 'rejected':
                return <Badge variant="destructive">Rejected</Badge>;
            case 'pending':
            default:
                return <Badge variant="secondary">Pending</Badge>;
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight font-headline">Event Registrations</h1>
            <Card>
                <CardHeader>
                    <CardTitle>{event.title}</CardTitle>
                    <CardDescription>
                        A total of <span className="font-bold">{registrations.length}</span> user(s) have registered for this event.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between mb-4 gap-4">
                        <div className="relative w-full max-w-sm">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search by user name..."
                                className="pl-10"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <Button variant="outline" onClick={downloadPDF} disabled={registrations.length === 0}>
                            <Download className="mr-2 h-4 w-4" />
                            Download PDF
                        </Button>
                    </div>

                    {filteredRegistrations.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead><User className="inline-block h-4 w-4 mr-2" />User Name</TableHead>
                                    {!event.isFree && <TableHead><Hash className="inline-block h-4 w-4 mr-2" />Transaction ID</TableHead>}
                                    <TableHead className="text-center">Status</TableHead>
                                    <TableHead className="text-center">Attended</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredRegistrations.map((reg) => (
                                    <TableRow key={reg.userName}>
                                        <TableCell className="font-medium">{reg.userName}</TableCell>
                                        {!event.isFree && <TableCell className="font-mono text-sm">{reg.transactionId || 'N/A'}</TableCell>}
                                        <TableCell className="text-center">{getStatusBadge(reg.status)}</TableCell>
                                        <TableCell className="text-center">
                                            <Switch
                                                checked={reg.attended}
                                                onCheckedChange={(checked) => handleAttendanceChange(reg.userName, checked)}
                                                aria-label="Mark attendance"
                                            />
                                        </TableCell>
                                        <TableCell className="text-right">
                                             <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent>
                                                    <DropdownMenuLabel>Change Status</DropdownMenuLabel>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem onClick={() => handleStatusChange(reg.userName, 'approved')} disabled={reg.status === 'approved'}>
                                                        <CheckCircle className="mr-2 h-4 w-4 text-green-600"/> Approve
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleStatusChange(reg.userName, 'rejected')} disabled={reg.status === 'rejected'}>
                                                        <XCircle className="mr-2 h-4 w-4 text-red-600"/> Reject
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <div className="text-center py-10">
                            <p className="text-muted-foreground">{searchTerm ? 'No matching registrations found.' : 'No registrations yet for this event.'}</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
