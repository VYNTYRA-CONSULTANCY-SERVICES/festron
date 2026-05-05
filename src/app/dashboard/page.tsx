"use client";

import { useEffect, useState } from 'react';
import type { Event } from '@/lib/data';
import EventCard from '@/components/EventCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, SlidersHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';
import Announcements from '@/components/Announcements';
import WelcomeGreeting from '@/components/WelcomeGreeting';
import { AnimatedWrapper, StaggerContainer, StaggerItem } from '@/components/AnimatedWrapper';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { fetchEvents, fetchRegistrationsByUser } from '@/lib/actions';
import { useAuth } from '@/contexts/AuthContext';

type FilterType = 'all' | 'free' | 'paid' | 'cultural' | 'technical' | 'spiritual';

type Registration = {
    eventId: string;
    userName: string;
    transactionId?: string;
    status: string;
    attended: boolean;
};

export default function DashboardPage() {
  const [allEvents, setAllEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [myRegistrations, setMyRegistrations] = useState<Event[]>([]);
  const [pastEvents, setPastEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  
  const { user, loading: authLoading } = useAuth();
  
  useEffect(() => {
    if (authLoading) return;
    
    const fetchData = async () => {
      setIsLoading(true);
      const events = await fetchEvents();
      setAllEvents(events);
      
      const now = new Date();
      setPastEvents(events.filter(e => new Date(e.date) < now));

      if (user) {
         const registrations = await fetchRegistrationsByUser(user.uid);
         const userEventIds = registrations.map((r: any) => r.eventId);
         setMyRegistrations(events.filter(e => userEventIds.includes(e.id)));
      }
      setIsLoading(false);
    };

    fetchData();
  }, [user, authLoading]);

  useEffect(() => {
    let events = allEvents.filter(e => new Date(e.date) >= new Date());

    if (searchTerm) {
      events = events.filter(event =>
        event.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (activeFilter !== 'all') {
      if (activeFilter === 'free') {
        events = events.filter(event => event.isFree);
      } else if (activeFilter === 'paid') {
        events = events.filter(event => !event.isFree);
      } else {
        events = events.filter(event => event.category?.toLowerCase() === activeFilter);
      }
    }

    setFilteredEvents(events);

  }, [searchTerm, activeFilter, allEvents]);

  const filters: { label: string; value: FilterType }[] = [
    { label: 'All', value: 'all' },
    { label: 'Free', value: 'free' },
    { label: 'Paid', value: 'paid' },
    { label: 'Cultural', value: 'cultural' },
    { label: 'Technical', value: 'technical' },
    { label: 'Spiritual', value: 'spiritual' },
  ];

  if (isLoading) {
    return (
       <div className="w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => <EventCard key={i} event={{} as Event} />)}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 w-full max-w-[1400px] mx-auto">
      <AnimatedWrapper delay={0.05}>
        <WelcomeGreeting />
      </AnimatedWrapper>
      
      <AnimatedWrapper delay={0.1}>
        <Announcements />
      </AnimatedWrapper>
      
      <AnimatedWrapper delay={0.2}>
        <Tabs defaultValue="upcoming" className="w-full">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <h1 className="text-4xl font-extrabold tracking-tight font-headline text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Event Hub</h1>
                <TabsList className="bg-black/20 border border-white/5 backdrop-blur-md">
                    <TabsTrigger value="upcoming">Upcoming Events</TabsTrigger>
                    <TabsTrigger value="my-registrations">My Registrations</TabsTrigger>
                    <TabsTrigger value="past">Past Events</TabsTrigger>
                </TabsList>
            </div>

            <TabsContent value="upcoming" className="space-y-6">
                <div className="flex flex-col lg:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-card/40 border border-white/10 backdrop-blur-md shadow-lg">
                    <div className="relative w-full lg:max-w-md group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                    <Input
                        placeholder="Search premium experiences..."
                        className="pl-10 h-12 bg-black/20 border-white/5 focus-visible:ring-primary/50 text-base rounded-xl"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                    </div>
                    <div className="flex items-center gap-2 w-full lg:w-auto overflow-x-auto pb-2 lg:pb-0 hide-scrollbar">
                    <div className="flex items-center gap-2 px-1">
                        <SlidersHorizontal className="h-5 w-5 text-muted-foreground mr-2 hidden sm:block" />
                        {filters.map(filter => (
                        <Button
                            key={filter.value}
                            variant={activeFilter === filter.value ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setActiveFilter(filter.value)}
                            className={cn(
                            "transition-all duration-300 rounded-full h-10 px-6 whitespace-nowrap border-white/10",
                            activeFilter === filter.value ? "shadow-[0_0_15px_-3px_hsl(var(--primary))] font-semibold" : "bg-white/5 hover:bg-white/10"
                            )}
                        >
                            {filter.label}
                        </Button>
                        ))}
                    </div>
                    </div>
                </div>
                
                <StaggerContainer delay={0.3} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pt-4">
                    {filteredEvents.map((event) => (
                    <StaggerItem key={event.id}>
                        <EventCard event={event} />
                    </StaggerItem>
                    ))}
                </StaggerContainer>
                
                {filteredEvents.length === 0 && (
                    <AnimatedWrapper delay={0.4} className="text-center py-20 col-span-full bg-card/20 rounded-2xl border border-white/5 backdrop-blur-sm">
                        <h3 className="text-2xl font-bold mb-2">No experiences found</h3>
                        <p className="text-muted-foreground">Adjust your filters to discover more events.</p>
                    </AnimatedWrapper>
                )}
            </TabsContent>

            <TabsContent value="my-registrations" className="space-y-6">
                 <StaggerContainer delay={0.1} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pt-4">
                    {myRegistrations.map((event) => (
                    <StaggerItem key={event.id}>
                        <EventCard event={event} />
                    </StaggerItem>
                    ))}
                </StaggerContainer>
                {myRegistrations.length === 0 && (
                     <div className="text-center py-20 bg-card/20 rounded-2xl border border-white/5 backdrop-blur-sm">
                        <h3 className="text-2xl font-bold mb-2">No Registrations Yet</h3>
                        <p className="text-muted-foreground">You haven't registered for any events yet.</p>
                    </div>
                )}
            </TabsContent>

            <TabsContent value="past" className="space-y-6">
                 <StaggerContainer delay={0.1} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pt-4">
                    {pastEvents.map((event) => (
                    <StaggerItem key={event.id}>
                        <EventCard event={event} />
                    </StaggerItem>
                    ))}
                </StaggerContainer>
                 {pastEvents.length === 0 && (
                     <div className="text-center py-20 bg-card/20 rounded-2xl border border-white/5 backdrop-blur-sm">
                        <h3 className="text-2xl font-bold mb-2">No Past Events</h3>
                        <p className="text-muted-foreground">There are no past events to show.</p>
                    </div>
                )}
            </TabsContent>
        </Tabs>
      </AnimatedWrapper>
    </div>
  );
}
