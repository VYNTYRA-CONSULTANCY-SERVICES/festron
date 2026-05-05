
'use client';

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from '@/hooks/use-toast';
import { List, Trash, XCircle } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

type Announcement = {
    id: string;
    message: string;
    createdAt: string;
};

export default function AnnouncementsPage() {
    const { toast } = useToast();
    const [message, setMessage] = useState('');
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [announcementToDelete, setAnnouncementToDelete] = useState<Announcement | null>(null);


    useEffect(() => {
        const storedAnnouncements: Announcement[] = JSON.parse(localStorage.getItem('announcements') || '[]');
        setAnnouncements(storedAnnouncements.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!message.trim()) return;
        setIsSubmitting(true);
        
        setTimeout(() => {
            const newAnnouncement: Announcement = {
                id: new Date().getTime().toString(),
                message,
                createdAt: new Date().toISOString(),
            };

            const updatedAnnouncements = [newAnnouncement, ...announcements];
            localStorage.setItem('announcements', JSON.stringify(updatedAnnouncements));
            setAnnouncements(updatedAnnouncements);

            setIsSubmitting(false);
            toast({
                title: "Announcement Posted!",
                description: "Your announcement is now visible to all users.",
            });
            setMessage('');
        }, 500);
    };

    const handleDeleteClick = (announcement: Announcement) => {
        setAnnouncementToDelete(announcement);
    };

    const handleDeleteConfirm = () => {
        if (!announcementToDelete) return;

        const updatedAnnouncements = announcements.filter(a => a.id !== announcementToDelete.id);
        localStorage.setItem('announcements', JSON.stringify(updatedAnnouncements));
        setAnnouncements(updatedAnnouncements);

        toast({
            title: "Announcement Deleted",
            description: `The announcement has been successfully deleted.`,
        });

        setAnnouncementToDelete(null);
    };


    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight font-headline">Post an Announcement</h1>

            <div className="grid md:grid-cols-2 gap-8 items-start">
                <Card>
                    <form onSubmit={handleSubmit}>
                        <CardHeader>
                            <CardTitle>New Announcement</CardTitle>
                            <CardDescription>This message will be broadcast to all users on their dashboard.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Textarea 
                                id="message" 
                                placeholder="Type your announcement here..." 
                                value={message} 
                                onChange={e => setMessage(e.target.value)} 
                                required 
                                className="min-h-[150px]" 
                            />
                        </CardContent>
                        <CardFooter>
                            <Button type="submit" className="w-full" disabled={isSubmitting}>
                                {isSubmitting ? 'Posting...' : 'Post Announcement'}
                            </Button>
                        </CardFooter>
                    </form>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><List /> Sent Announcements</CardTitle>
                        <CardDescription>A log of all previously sent announcements.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {announcements.length > 0 ? (
                            <ul className="space-y-4">
                                {announcements.map(ann => (
                                    <li key={ann.id} className="p-4 border rounded-md bg-muted/50 text-sm flex justify-between items-start gap-4">
                                       <div>
                                            <p className="text-muted-foreground">{ann.message}</p>
                                            <p className="text-xs text-muted-foreground/70 mt-2">{new Date(ann.createdAt).toLocaleString()}</p>
                                       </div>
                                       <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => handleDeleteClick(ann)}>
                                            <Trash className="h-4 w-4 text-destructive"/>
                                       </Button>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-center text-muted-foreground py-8">No announcements have been sent yet.</p>
                        )}
                    </CardContent>
                </Card>
            </div>
             <AlertDialog open={!!announcementToDelete} onOpenChange={(isOpen) => !isOpen && setAnnouncementToDelete(null)}>
                <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete the announcement.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive hover:bg-destructive/90">
                        Delete
                    </AlertDialogAction>
                </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
