'use client';

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from '@/hooks/use-toast';

type ContactSubmission = {
    id: string;
    name: string;
    email: string;
    message: string;
    submittedAt: string;
};

export default function ContactPage() {
    const { toast } = useToast();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const userName = localStorage.getItem('userName');
        if (userName) {
            setName(userName);
        }
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        
        // Simulate network request
        setTimeout(() => {
            const newSubmission: ContactSubmission = {
                id: new Date().getTime().toString(),
                name,
                email,
                message,
                submittedAt: new Date().toISOString(),
            };

            const submissions: ContactSubmission[] = JSON.parse(localStorage.getItem('contactSubmissions') || '[]');
            submissions.push(newSubmission);
            localStorage.setItem('contactSubmissions', JSON.stringify(submissions));

            setIsSubmitting(false);
            toast({
                title: "Message Sent!",
                description: "Thank you for contacting us. We will get back to you shortly.",
            });
            setMessage('');
            setEmail('');
        }, 1000);
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight font-headline">Contact Us</h1>
            <Card className="max-w-2xl mx-auto">
                <CardHeader>
                    <CardTitle>Get in Touch</CardTitle>
                    <CardDescription>Have a question or feedback? Fill out the form below.</CardDescription>
                </CardHeader>
                <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input id="name" placeholder="Your Name" value={name} onChange={e => setName(e.target.value)} required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email Address</Label>
                            <Input id="email" type="email" placeholder="your.email@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="message">Message</Label>
                            <Textarea id="message" placeholder="Your message..." value={message} onChange={e => setMessage(e.target.value)} required className="min-h-[150px]" />
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button type="submit" className="w-full" disabled={isSubmitting}>
                            {isSubmitting ? 'Sending...' : 'Send Message'}
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
}
