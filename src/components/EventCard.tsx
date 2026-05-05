"use client";

import Image from 'next/image';
import type { Event } from '@/lib/data';
import { Card, CardContent, CardFooter, CardHeader } from './ui/card';
import { Button } from './ui/button';
import { Calendar, MapPin, Download } from 'lucide-react';
import { Badge } from './ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useEffect, useState } from 'react';
import { Skeleton } from './ui/skeleton';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { fetchRegistrationsByUser, createRegistrationAction, deleteRegistrationAction } from '@/lib/actions';
import { useAuth } from '@/contexts/AuthContext';

type RegistrationStatus = 'pending' | 'approved' | 'rejected';

type Registration = {
    eventId: string;
    userName: string;
    transactionId?: string;
    status: RegistrationStatus;
    attended: boolean;
};

type EventCardProps = {
  event: Event;
};

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function EventCard({ event }: EventCardProps) {
  const { toast } = useToast();
  const [isRegistered, setIsRegistered] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [registrationDetails, setRegistrationDetails] = useState<Registration | null>(null);
  const router = useRouter();

  const { user } = useAuth();

  useEffect(() => {
    setIsClient(true);
    const checkRegistration = async () => {
        if (!user) return;
        const registrations = await fetchRegistrationsByUser(user.uid);
        const registration = registrations.find((r: any) => r.eventId === event.id);
        if (registration) {
            setIsRegistered(true);
            setRegistrationDetails(registration as Registration);
        }
    };
    checkRegistration();
  }, [event.id, user]);

  const handleRegister = async (regDetails: Omit<Registration, 'eventId' | 'attended' | 'status' | 'userName'>) => {
    if (!user) {
        toast({ variant: "destructive", title: "Login Required", description: "Please log in to register for events." });
        return;
    }
      
    const newRegistration = { 
        id: `reg_${Date.now()}`,
        eventId: event.id, 
        userId: user.uid,
        userName: user.displayName || user.email?.split('@')[0] || 'User',
        ...regDetails,
        status: 'approved',
        attended: false,
    };
    await createRegistrationAction(newRegistration);
    setIsRegistered(true);
    setRegistrationDetails(newRegistration as Registration);
    toast({ title: "Registration Successful!", description: `You have successfully registered for ${event.title}.` });
    router.refresh();
  };

  const handleUnregister = async () => {
    if (!user || !registrationDetails) return;

    await deleteRegistrationAction((registrationDetails as any).id);
    setIsRegistered(false);
    setRegistrationDetails(null);
    toast({ title: "Unregistered", description: `You have unregistered from ${event.title}.`, variant: "default" });
    router.refresh();
  };


  const handleFreeRegister = () => {
    if (user) {
        handleRegister({});
    } else {
        toast({ variant: "destructive", title: "Login Required", description: "Please log in to register." });
    }
  };

  const handlePaidRegister = async () => {
    if (!user) {
        toast({ variant: "destructive", title: "Login Required", description: "Please log in to register." });
        return;
    }

    setIsProcessingPayment(true);
    const isScriptLoaded = await loadRazorpayScript();

    if (!isScriptLoaded) {
      toast({ title: 'Payment Error', description: 'Razorpay SDK failed to load.', variant: 'destructive' });
      setIsProcessingPayment(false);
      return;
    }

    try {
      const response = await fetch('/api/razorpay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId: event.id, eventTitle: event.title, eventPrice: event.price }),
      });
      
      const data = await response.json();
      
      if (!response.ok || data.error) {
        toast({ title: 'Payment Error', description: data.error || 'Failed to initiate payment', variant: 'destructive' });
        setIsProcessingPayment(false);
        return;
      }

      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: "Festron Platform",
        description: `Registration for ${event.title}`,
        order_id: data.orderId,
        handler: function (response: any) {
            handleRegister({ 
                transactionId: response.razorpay_payment_id 
            });
            setIsProcessingPayment(false);
        },
        prefill: {
            name: user.displayName || user.email?.split('@')[0] || "Guest",
            email: user.email || ""
        },
        theme: {
            color: "#FF8C00" // Vyntyra Orange
        },
        modal: {
            ondismiss: function() {
                setIsProcessingPayment(false);
            }
        }
      };

      const paymentObject = new (window as any).Razorpay(options);
      paymentObject.open();

    } catch (err) {
      toast({ title: 'Payment Error', description: 'Failed to connect to payment gateway', variant: 'destructive' });
      setIsProcessingPayment(false);
    }
  };

  const handleRegisterClick = () => {
    if (isRegistered) {
        handleUnregister();
    }
    else if (event.isFree) {
      handleFreeRegister();
    } else {
      handlePaidRegister();
    }
  }

  const generateICSFile = () => {
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toISOString().split('T')[0].replace(/-/g, '');
    }

    const startDate = formatDate(event.date);
    const endDate = formatDate(new Date(new Date(event.date).getTime() + 24 * 60 * 60 * 1000).toISOString());


    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Festron//Your Campus Event Hub//EN
BEGIN:VEVENT
UID:${event.id}@festron.com
DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z
DTSTART;VALUE=DATE:${startDate}
DTEND;VALUE=DATE:${endDate}
SUMMARY:${event.title}
DESCRIPTION:${event.description.replace(/\n/g, '\\n')}
LOCATION:${event.location}
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${event.title.replace(/ /g, '_')}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
  
  if (!isClient || !event || !event.id) {
    return (
        <Card className="flex flex-col overflow-hidden h-full">
            <Skeleton className="relative aspect-video w-full" />
            <CardContent className="p-4 flex-grow">
                <Skeleton className="h-5 w-16 mb-2" />
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-full mb-1" />
                <Skeleton className="h-4 w-full mb-4" />
                <div className="space-y-2">
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-4 w-1/2" />
                </div>
            </CardContent>
            <CardFooter className="p-4">
                <Skeleton className="h-10 w-full" />
            </CardFooter>
        </Card>
    );
  }

  return (
    <>
      <Card className="flex flex-col overflow-hidden h-full transition-all duration-700 hover:shadow-[0_0_50px_-10px_rgba(255,0,0,0.3)] hover:-translate-y-3 hover:scale-[1.02] border-white/10 bg-black/40 backdrop-blur-xl group relative">
        <div className="absolute inset-0 bg-gradient-to-t from-red-900/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 z-0 pointer-events-none" />
        <CardHeader className="p-0 overflow-hidden relative z-10">
          <div className="relative aspect-video">
            <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent z-10" />
            <Image
              src={event.imageUrl || "https://picsum.photos/seed/placeholder/600/400"}
              alt={event.title || "Event Image"}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-110"
              data-ai-hint={event.imageHint}
            />
            <div className="absolute top-4 right-4 z-20">
              <Badge variant={event.isFree ? "secondary" : "default"} className={cn("px-3 py-1 font-semibold backdrop-blur-md border-white/20", event.isFree ? "bg-white/10 text-white hover:bg-white/20" : "bg-primary text-primary-foreground shadow-[0_0_15px_-3px_hsl(var(--primary))]")}>
                  {event.isFree ? 'Free' : `₹${event.price}`}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-5 flex-grow flex flex-col relative z-20 -mt-6">
          <h3 className="text-2xl font-bold font-headline mb-3 leading-tight group-hover:text-primary transition-colors">{event.title}</h3>
          <p className="text-sm text-muted-foreground/80 mb-5 flex-grow line-clamp-3 leading-relaxed">{event.description}</p>
          <div className="space-y-3 text-sm font-medium text-muted-foreground">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-white/5 border border-white/5">
                <Calendar className="h-4 w-4 text-primary" />
              </div>
              <span>{new Date(event.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-white/5 border border-white/5">
                <MapPin className="h-4 w-4 text-primary" />
              </div>
              <span className="truncate">{event.location}</span>
            </div>
          </div>
        </CardContent>
        <CardFooter className="p-5 bg-black/20 border-t border-white/5 flex gap-3">
          <Button 
            className={cn("w-full h-11 font-semibold transition-all", isRegistered ? "bg-white/5 hover:bg-white/10 text-white border-white/10" : "shadow-[0_0_15px_-3px_hsl(var(--primary))] hover:shadow-[0_0_25px_-3px_hsl(var(--primary))]")} 
            onClick={handleRegisterClick} 
            variant={isRegistered ? "outline" : "default"}
            disabled={isProcessingPayment}
          >
            {isProcessingPayment ? "Processing..." : isRegistered ? 'Unregister' : 'Register Now'}
          </Button>
          {isRegistered && (
            <Button
              className="w-full h-11 font-semibold bg-white/5 hover:bg-white/10 border-white/10"
              variant="outline"
              onClick={generateICSFile}
            >
              <Download className="mr-2 h-4 w-4" />
              Add to Calendar
            </Button>
          )}
        </CardFooter>
      </Card>
    </>
  );
}
