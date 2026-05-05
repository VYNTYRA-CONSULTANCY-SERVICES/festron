'use client';

import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, Mail, Camera, Save, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { updateProfile } from 'firebase/auth';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { AnimatedWrapper } from '@/components/AnimatedWrapper';

export default function ProfilePage() {
    const { user, loading } = useAuth();
    const { toast } = useToast();

    const [displayName, setDisplayName] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);

    // Initialize local state when user data loads
    useEffect(() => {
        if (user) {
            setDisplayName(user.displayName || '');
        }
    }, [user]);

    const handleSaveProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;

        setIsSaving(true);
        try {
            await updateProfile(user, { displayName });
            toast({ title: "Profile Updated", description: "Your display name has been saved successfully." });
        } catch (error: any) {
            toast({ variant: "destructive", title: "Update Failed", description: error.message });
        } finally {
            setIsSaving(false);
        }
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !user) return;

        // Basic validation
        if (file.size > 5 * 1024 * 1024) {
            toast({ variant: "destructive", title: "File too large", description: "Please upload an image smaller than 5MB." });
            return;
        }

        setIsUploading(true);
        try {
            // Upload to Firebase Storage
            const storageRef = ref(storage, `avatars/${user.uid}/${file.name}`);
            await uploadBytes(storageRef, file);
            const downloadURL = await getDownloadURL(storageRef);

            // Update Firebase Auth Profile
            await updateProfile(user, { photoURL: downloadURL });

            // Force a reload to show the new image instantly, or trust React state
            // (Since `user` object mutates, sometimes we need to refresh to trigger context update, but let's try direct)
            toast({ title: "Avatar Updated", description: "Your profile picture has been updated." });
            window.location.reload(); // Quickest way to force context re-render across the app
        } catch (error: any) {
            toast({ variant: "destructive", title: "Upload Failed", description: error.message });
        } finally {
            setIsUploading(false);
        }
    };

    if (loading) {
        return (
            <div className="space-y-6 flex items-center justify-center min-h-[50vh]">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    if (!user) {
        return (
            <div className="space-y-6">
                <h1 className="text-3xl font-bold tracking-tight font-headline">My Profile</h1>
                <Card className="max-w-2xl mx-auto p-12 text-center text-muted-foreground border-white/10 bg-white/5 backdrop-blur-xl">
                    Please sign in to view your profile settings.
                </Card>
            </div>
        )
    }

    // Calculate initials fallback
    const nameParts = (user.displayName || user.email || "User").split(' ');
    const initials = nameParts.length > 1
        ? nameParts[0].charAt(0) + nameParts[nameParts.length - 1].charAt(0)
        : nameParts[0].charAt(0);

    return (
        <AnimatedWrapper className="space-y-6 pb-20">
            <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline">Profile Settings</h1>
                <p className="text-muted-foreground mt-2">Manage your account details and public appearance.</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                {/* Left Column: Avatar & Basic Info */}
                <Card className="border-white/10 bg-card/40 backdrop-blur-xl shadow-2xl relative overflow-hidden">
                    {/* Background glow */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />

                    <CardHeader>
                        <CardTitle className="text-xl">Avatar</CardTitle>
                        <CardDescription>Click the camera icon to upload a custom picture.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center justify-center py-8 space-y-6">
                        <div className="relative group">
                            <Avatar className="h-32 w-32 border-4 border-background shadow-xl">
                                {user.photoURL && <AvatarImage src={user.photoURL} alt={user.displayName || 'Avatar'} referrerPolicy="no-referrer" />}
                                <AvatarFallback className="text-4xl bg-primary/20 text-primary">{initials.toUpperCase()}</AvatarFallback>
                            </Avatar>

                            {/* Upload Overlay */}
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                disabled={isUploading}
                                className="absolute inset-0 bg-black/60 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isUploading ? (
                                    <Loader2 className="h-8 w-8 text-white animate-spin" />
                                ) : (
                                    <>
                                        <Camera className="h-8 w-8 text-white mb-2" />
                                        <span className="text-xs font-semibold text-white uppercase tracking-wider">Change</span>
                                    </>
                                )}
                            </button>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleImageUpload}
                                accept="image/*"
                                className="hidden"
                            />
                        </div>

                        <div className="text-center space-y-1">
                            <h3 className="text-2xl font-bold font-headline">{user.displayName || "Anonymous User"}</h3>
                            <p className="text-muted-foreground flex items-center justify-center gap-2">
                                <Mail className="h-4 w-4" />
                                {user.email}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Right Column: Update Details */}
                <Card className="border-white/10 bg-card/40 backdrop-blur-xl shadow-2xl relative overflow-hidden">
                    {/* Background glow */}
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none" />

                    <form onSubmit={handleSaveProfile}>
                        <CardHeader>
                            <CardTitle className="text-xl">Personal Information</CardTitle>
                            <CardDescription>Update how your name appears across the platform.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2 relative group">
                                <Label htmlFor="name" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground group-focus-within:text-primary transition-colors">Display Name</Label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                    <Input
                                        id="name"
                                        placeholder="Enter your full name"
                                        required
                                        value={displayName}
                                        onChange={(e) => setDisplayName(e.target.value)}
                                        className="pl-10 bg-black/20 border-white/10 focus-visible:ring-primary transition-all h-11"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2 relative group opacity-50 cursor-not-allowed">
                                <Label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Email Address (Locked)</Label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        id="email"
                                        type="email"
                                        disabled
                                        value={user.email || ''}
                                        className="pl-10 bg-black/20 border-white/5 h-11 cursor-not-allowed"
                                    />
                                </div>
                            </div>
                        </CardContent>
                        <CardFooter className="pt-4">
                            <Button type="submit" disabled={isSaving || displayName === user.displayName} className="w-full h-11 font-semibold shadow-[0_0_20px_-5px_hsl(var(--primary))] hover:shadow-[0_0_30px_-5px_hsl(var(--primary))] transition-all">
                                {isSaving ? (
                                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
                                ) : (
                                    <><Save className="mr-2 h-4 w-4" /> Save Changes</>
                                )}
                            </Button>
                        </CardFooter>
                    </form>
                </Card>
            </div>
        </AnimatedWrapper>
    );
}
