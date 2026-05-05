"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Ticket, ShieldCheck, Mail, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatedWrapper, StaggerContainer, StaggerItem } from "@/components/AnimatedWrapper";

export default function OrganizerLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push("/admin");
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40rem] h-[40rem] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />

      <AnimatedWrapper className="w-full max-w-md relative z-10">
        <Link href="/" className="flex justify-center mb-8 items-center gap-3 text-foreground transition-transform hover:scale-105">
          <div className="p-2 bg-indigo-500/10 rounded-xl backdrop-blur-md">
            <Ticket className="h-8 w-8 text-indigo-500" />
          </div>
          <span className="text-3xl font-extrabold font-headline tracking-tight">Festron</span>
        </Link>
        
        <Card className="border-white/10 bg-card/40 backdrop-blur-2xl shadow-2xl overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-50" />
          
          <CardHeader className="text-center pb-6">
            <div className="mx-auto w-12 h-12 bg-indigo-500/10 rounded-full flex items-center justify-center mb-4">
              <ShieldCheck className="w-6 h-6 text-indigo-500" />
            </div>
            <CardTitle className="text-2xl font-bold">Organizer Portal</CardTitle>
            <CardDescription className="text-muted-foreground/80">Secure access for event managers</CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-5">
              <StaggerContainer delay={0.1}>
                <StaggerItem>
                  <div className="space-y-2 relative group">
                    <Label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground group-focus-within:text-indigo-400 transition-colors">Admin Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-indigo-400 transition-colors" />
                      <Input 
                        id="email" 
                        type="email"
                        placeholder="admin@festron.edu" 
                        required 
                        value={email} 
                        onChange={(e) => setEmail(e.target.value)} 
                        className="pl-10 bg-black/20 border-white/10 focus-visible:ring-indigo-500 focus-visible:border-indigo-500 transition-all h-11"
                      />
                    </div>
                  </div>
                </StaggerItem>
                <StaggerItem>
                  <div className="space-y-2 relative group mt-4">
                    <Label htmlFor="password" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground group-focus-within:text-indigo-400 transition-colors">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-indigo-400 transition-colors" />
                      <Input 
                        id="password" 
                        type="password"
                        placeholder="••••••••" 
                        required 
                        value={password} 
                        onChange={(e) => setPassword(e.target.value)} 
                        className="pl-10 bg-black/20 border-white/10 focus-visible:ring-indigo-500 focus-visible:border-indigo-500 transition-all h-11"
                      />
                    </div>
                  </div>
                </StaggerItem>
              </StaggerContainer>
            </CardContent>
            <CardFooter className="pt-2 pb-6 px-6 flex-col gap-4">
              <AnimatedWrapper delay={0.3} className="w-full">
                <Button type="submit" className="w-full h-12 text-base font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-[0_0_20px_-5px_rgba(79,70,229,0.5)] hover:shadow-[0_0_30px_-5px_rgba(79,70,229,0.6)] transition-all">
                  Authenticate
                </Button>
              </AnimatedWrapper>
            </CardFooter>
          </form>
        </Card>
      </AnimatedWrapper>
    </div>
  );
}
