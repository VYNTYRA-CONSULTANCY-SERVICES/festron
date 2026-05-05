
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Megaphone } from 'lucide-react';
import Autoplay from "embla-carousel-autoplay"


type Announcement = {
    id: string;
    message: string;
    createdAt: string;
};

export default function Announcements() {
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);

    useEffect(() => {
        const storedAnnouncements: Announcement[] = JSON.parse(localStorage.getItem('announcements') || '[]');
        setAnnouncements(storedAnnouncements.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5)); // Get latest 5
    }, []);

    if (announcements.length === 0) {
        return null;
    }

    return (
        <Card className="mb-8">
            <CardContent className="p-4">
                 <Carousel 
                    className="w-full"
                    plugins={[
                        Autoplay({
                          delay: 5000,
                          stopOnInteraction: true,
                        }),
                      ]}
                 >
                    <CarouselContent>
                        {announcements.map((ann) => (
                            <CarouselItem key={ann.id}>
                                <div className="flex items-center gap-4 text-center">
                                    <span className="relative flex h-6 w-6 shrink-0">
                                        <Megaphone className="absolute inline-flex h-full w-full animate-ping rounded-full text-primary opacity-75" />
                                        <Megaphone className="relative inline-flex h-6 w-6 text-primary" />
                                    </span>
                                    <p className="text-sm font-medium text-muted-foreground flex-1 animate-shake">{ann.message}</p>
                                </div>
                            </CarouselItem>
                        ))}
                    </CarouselContent>
                    {announcements.length > 1 && (
                        <>
                            <CarouselPrevious className="absolute left-[-1rem] top-1/2 -translate-y-1/2 " />
                            <CarouselNext className="absolute right-[-1rem] top-1/2 -translate-y-1/2 " />
                        </>
                    )}
                </Carousel>
            </CardContent>
        </Card>
    );
}
