"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, Mail, ShieldAlert, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { fetchUserRole } from '@/lib/actions';
import { AnimatedWrapper } from '@/components/AnimatedWrapper';

export default function AdminLoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();
    const { toast } = useToast();

    const handleAdminLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            // 1. Authenticate via Firebase
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // 2. Verify Role via SQL Database
            const role = await fetchUserRole(user.uid);
            
            if (role !== 'admin') {
                // If not an admin, immediately log them out and reject
                await auth.signOut();
                toast({
                    variant: "destructive",
                    title: "Access Denied",
                    description: "You do not have administrative privileges."
                });
                setIsLoading(false);
                return;
            }

            toast({
                title: "Authentication Successful",
                description: "Welcome to the Master Control Center.",
            });
            
            router.push('/superadmin');

        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Authentication Failed",
                description: error.message || "Invalid credentials."
            });
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-black">
            {/* Background Effects */}
            <div className="absolute inset-0 z-0">
                <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-red-900/20 rounded-full blur-[120px]" />
                <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-red-600/10 rounded-full blur-[150px]" />
            </div>

            <AnimatedWrapper className="w-full max-w-md z-10">
                <Card className="border-red-500/20 bg-black/60 backdrop-blur-2xl shadow-[0_0_50px_-12px_rgba(220,38,38,0.3)]">
                    <CardHeader className="space-y-4 text-center pb-8">
                        <div className="mx-auto bg-red-500/10 p-4 rounded-full w-20 h-20 flex items-center justify-center border border-red-500/30">
                            <ShieldAlert className="w-10 h-10 text-red-500" />
                        </div>
                        <div>
                            <CardTitle className="text-3xl font-bold tracking-tight text-white font-headline">Master Admin</CardTitle>
                            <CardDescription className="text-red-400/80 mt-2">Restricted Access Portal</CardDescription>
                        </div>
                    </CardHeader>
                    <form onSubmit={handleAdminLogin}>
                        <CardContent className="space-y-6">
                            <div className="space-y-2 group">
                                <Label htmlFor="email" className="text-xs uppercase tracking-widest text-muted-foreground group-focus-within:text-red-400 transition-colors">Admin Email</Label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-red-400 transition-colors" />
                                    <Input 
                                        id="email" 
                                        type="email" 
                                        required 
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="pl-10 h-12 bg-white/5 border-white/10 focus-visible:ring-red-500/50 focus-visible:border-red-500 transition-all text-lg" 
                                        placeholder="admin@festron.com"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2 group">
                                <Label htmlFor="password" className="text-xs uppercase tracking-widest text-muted-foreground group-focus-within:text-red-400 transition-colors">Passphrase</Label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-red-400 transition-colors" />
                                    <Input 
                                        id="password" 
                                        type="password" 
                                        required 
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="pl-10 h-12 bg-white/5 border-white/10 focus-visible:ring-red-500/50 focus-visible:border-red-500 transition-all text-lg" 
                                        placeholder="••••••••"
                                    />
                                </div>
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button 
                                type="submit" 
                                className="w-full h-12 text-lg font-semibold bg-red-600 hover:bg-red-700 text-white shadow-[0_0_20px_-5px_rgba(220,38,38,0.5)] transition-all disabled:opacity-50"
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Authenticating...</>
                                ) : (
                                    'Initialize Override'
                                )}
                            </Button>
                        </CardFooter>
                    </form>
                </Card>
            </AnimatedWrapper>
        </div>
    );
}
