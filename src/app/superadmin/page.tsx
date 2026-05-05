"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield, ShieldAlert, Users, Ticket, IndianRupee, Database, Activity, Loader2, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { fetchAllUsers, fetchEvents, fetchAllRegistrations, updateUserRoleAction, deleteEventAction } from "@/lib/actions";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { AnimatedWrapper } from '@/components/AnimatedWrapper';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import type { Event } from '@/lib/data';

export default function SuperAdminDashboard() {
    const [users, setUsers] = useState<any[]>([]);
    const [events, setEvents] = useState<Event[]>([]);
    const [registrations, setRegistrations] = useState<any[]>([]);
    const [isLoadingData, setIsLoadingData] = useState(true);

    const { toast } = useToast();
    const { role, loading: authLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (authLoading) return;
        
        if (role !== 'admin') {
            router.push('/dashboard');
            return;
        }

        const fetchAllData = async () => {
            setIsLoadingData(true);
            try {
                const [dbUsers, dbEvents, dbRegs] = await Promise.all([
                    fetchAllUsers(),
                    fetchEvents(),
                    fetchAllRegistrations()
                ]);
                setUsers(dbUsers);
                setEvents(dbEvents);
                setRegistrations(dbRegs);
            } catch (err) {
                console.error(err);
                toast({ variant: "destructive", title: "Database Error", description: "Failed to fetch master data." });
            } finally {
                setIsLoadingData(false);
            }
        };

        fetchAllData();
    }, [role, authLoading, router]);

    const handleRoleChange = async (userId: string, newRole: string) => {
        try {
            await updateUserRoleAction(userId, newRole);
            setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
            toast({ title: "Role Updated", description: `User role successfully changed to ${newRole}.` });
        } catch (error) {
             toast({ variant: "destructive", title: "Update Failed" });
        }
    };

    const handleDeleteEvent = async (eventId: string) => {
        try {
            await deleteEventAction(eventId);
            setEvents(events.filter(e => e.id !== eventId));
            toast({ title: "Event Deleted", description: "Record permanently removed from D1." });
        } catch (error) {
            toast({ variant: "destructive", title: "Deletion Failed" });
        }
    };

    if (authLoading || isLoadingData) {
        return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-red-500" /></div>;
    }

    // Analytics Data Prep
    const roleDistribution = [
        { name: 'Admins', value: users.filter(u => u.role === 'admin').length },
        { name: 'Organizers', value: users.filter(u => u.role === 'organizer').length },
        { name: 'Users', value: users.filter(u => u.role === 'user').length },
    ];
    const COLORS = ['#ef4444', '#f59e0b', '#3b82f6'];

    const totalRevenue = events.reduce((acc, event) => {
        const regsForEvent = registrations.filter(r => r.eventId === event.id).length;
        return acc + ((event.price || 0) * regsForEvent);
    }, 0);

    return (
        <AnimatedWrapper className="space-y-8 pb-20">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-4xl font-bold tracking-tight font-headline text-red-500 flex items-center gap-3">
                        <Database className="w-8 h-8" />
                        God Mode
                    </h1>
                    <p className="text-muted-foreground mt-2">Master Database Control & Deep Analytics.</p>
                </div>
                <Badge variant="outline" className="border-red-500 text-red-500 px-4 py-1 text-sm bg-red-500/10">
                    Live Cloudflare D1 Connection
                </Badge>
            </div>
            
            {/* KPI Cards */}
            <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
                <Card className="bg-black/40 backdrop-blur-xl border-white/5 shadow-2xl">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Total Accounts</CardTitle>
                        <Users className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent><div className="text-3xl font-bold font-headline">{users.length}</div></CardContent>
                </Card>
                <Card className="bg-black/40 backdrop-blur-xl border-white/5 shadow-2xl">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Global Events</CardTitle>
                        <Ticket className="h-4 w-4 text-emerald-500" />
                    </CardHeader>
                    <CardContent><div className="text-3xl font-bold font-headline">{events.length}</div></CardContent>
                </Card>
                <Card className="bg-black/40 backdrop-blur-xl border-white/5 shadow-2xl">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Total Tickets Sold</CardTitle>
                        <Activity className="h-4 w-4 text-purple-500" />
                    </CardHeader>
                    <CardContent><div className="text-3xl font-bold font-headline">{registrations.length}</div></CardContent>
                </Card>
                <Card className="bg-black/40 backdrop-blur-xl border-red-500/20 shadow-[0_0_30px_-10px_rgba(239,68,68,0.2)]">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-red-400">Total Ecosystem Revenue</CardTitle>
                        <IndianRupee className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent><div className="text-3xl font-bold font-headline text-red-500">₹{totalRevenue.toLocaleString()}</div></CardContent>
                </Card>
            </div>

            <Tabs defaultValue="analytics" className="w-full">
                <TabsList className="bg-black/40 border border-white/10 w-full justify-start h-12 mb-6 rounded-lg p-1">
                    <TabsTrigger value="analytics" className="data-[state=active]:bg-red-500 data-[state=active]:text-white">Analytics Engine</TabsTrigger>
                    <TabsTrigger value="users" className="data-[state=active]:bg-white/10">User Registry</TabsTrigger>
                    <TabsTrigger value="events" className="data-[state=active]:bg-white/10">Event Matrix</TabsTrigger>
                    <TabsTrigger value="registrations" className="data-[state=active]:bg-white/10">Registration Log</TabsTrigger>
                </TabsList>

                {/* Analytics Tab */}
                <TabsContent value="analytics" className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card className="bg-black/40 border-white/5 backdrop-blur-xl">
                            <CardHeader>
                                <CardTitle>Role Distribution</CardTitle>
                                <CardDescription>Live breakdown of ecosystem privileges.</CardDescription>
                            </CardHeader>
                            <CardContent className="h-[300px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={roleDistribution} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                                            {roleDistribution.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <RechartsTooltip contentStyle={{ backgroundColor: '#000', border: '1px solid rgba(255,255,255,0.1)' }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                {/* Users Tab */}
                <TabsContent value="users">
                    <Card className="bg-black/40 border-white/5 backdrop-blur-xl">
                        <CardHeader>
                            <CardTitle>Global User Registry</CardTitle>
                            <CardDescription>Direct SQL modification access.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="rounded-md border border-white/10 overflow-hidden">
                                <Table>
                                    <TableHeader className="bg-white/5">
                                        <TableRow>
                                            <TableHead>UUID</TableHead>
                                            <TableHead>Email</TableHead>
                                            <TableHead>Role</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {users.map(u => (
                                            <TableRow key={u.id}>
                                                <TableCell className="font-mono text-xs text-muted-foreground">{u.id}</TableCell>
                                                <TableCell>{u.email}</TableCell>
                                                <TableCell>
                                                    <Select value={u.role} onValueChange={(val) => handleRoleChange(u.id, val)}>
                                                        <SelectTrigger className="w-[140px] h-8 bg-black/20 border-white/10">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="user">User</SelectItem>
                                                            <SelectItem value="organizer">Organizer</SelectItem>
                                                            <SelectItem value="admin">Administrator</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Events Tab */}
                <TabsContent value="events">
                    <Card className="bg-black/40 border-white/5 backdrop-blur-xl">
                        <CardHeader>
                            <CardTitle>Event Matrix</CardTitle>
                            <CardDescription>Force delete or modify any event globally.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="rounded-md border border-white/10 overflow-hidden">
                                <Table>
                                    <TableHeader className="bg-white/5">
                                        <TableRow>
                                            <TableHead>Event ID</TableHead>
                                            <TableHead>Title</TableHead>
                                            <TableHead>Price</TableHead>
                                            <TableHead className="text-right">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {events.map(e => (
                                            <TableRow key={e.id}>
                                                <TableCell className="font-mono text-xs text-muted-foreground">{e.id.substring(0,8)}...</TableCell>
                                                <TableCell className="font-semibold">{e.title}</TableCell>
                                                <TableCell>{e.isFree ? 'Free' : `₹${e.price}`}</TableCell>
                                                <TableCell className="text-right">
                                                    <Button variant="destructive" size="sm" onClick={() => handleDeleteEvent(e.id)}>
                                                        <Trash2 className="w-4 h-4 mr-2" /> Delete
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Registrations Tab */}
                <TabsContent value="registrations">
                    <Card className="bg-black/40 border-white/5 backdrop-blur-xl">
                        <CardHeader>
                            <CardTitle>Raw Registration Log</CardTitle>
                            <CardDescription>View all ticket transactions.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="rounded-md border border-white/10 overflow-hidden">
                                <Table>
                                    <TableHeader className="bg-white/5">
                                        <TableRow>
                                            <TableHead>Record ID</TableHead>
                                            <TableHead>User ID</TableHead>
                                            <TableHead>Event ID</TableHead>
                                            <TableHead>Status</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {registrations.map(r => (
                                            <TableRow key={r.id}>
                                                <TableCell className="font-mono text-xs text-muted-foreground">{r.id}</TableCell>
                                                <TableCell className="font-mono text-xs text-muted-foreground">{r.userId}</TableCell>
                                                <TableCell className="font-mono text-xs text-muted-foreground">{r.eventId}</TableCell>
                                                <TableCell>
                                                    <Badge variant="outline" className="border-emerald-500 text-emerald-500">
                                                        {r.status || 'Confirmed'}
                                                    </Badge>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </AnimatedWrapper>
    );
}
