
"use client";

import { Ticket, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";

const navItems = [
  { href: "/dashboard", label: "All Events" },
  { href: "/dashboard/my-registrations", label: "My Registrations" },
  { href: "/dashboard/chatbot", label: "AI Assistant" },
  { href: "/dashboard/contact", label: "Contact Us" },
];

export default function UserHeader() {
  const pathname = usePathname();
  const { user, loading } = useAuth();
  const [initials, setInitials] = useState("");
  const [userName, setUserName] = useState("");

  useEffect(() => {
    if (user) {
      const name = user.displayName || user.email?.split('@')[0] || "User";
      setUserName(name);

      const nameParts = name.split(" ");
      const newInitials = nameParts.length > 1
        ? nameParts[0].charAt(0) + nameParts[nameParts.length - 1].charAt(0)
        : nameParts[0].charAt(0);
      setInitials(newInitials.toUpperCase());
    }
  }, [user]);

  return (
    <header className="sticky top-0 flex h-20 items-center border-b border-white/10 bg-background/60 backdrop-blur-xl px-4 md:px-8 z-50 transition-all duration-300">
      {/* Left side: Logo and Mobile Menu */}
      <div className="flex items-center gap-4">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="shrink-0 md:hidden border-white/10 bg-white/5 hover:bg-white/10">
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle navigation menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="bg-background/95 backdrop-blur-xl border-r border-white/10">
            <nav className="grid gap-6 text-lg font-medium mt-8">
              <Link
                href="/dashboard"
                className="flex items-center gap-3 text-lg font-semibold"
              >
                <div className="p-2 bg-primary/10 rounded-xl">
                  <Ticket className="h-6 w-6 text-primary" />
                </div>
                <span className="font-headline tracking-tight">Festron</span>
              </Link>
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "transition-all duration-300 px-4 py-2 rounded-lg hover:bg-white/5",
                    pathname === item.href ? "text-primary bg-primary/10 font-semibold" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
        <Link
          href="/dashboard"
          className="items-center gap-3 hidden md:flex transition-transform hover:scale-105"
        >
          <div className="p-2 bg-primary/10 rounded-xl">
            <Ticket className="h-6 w-6 text-primary" />
          </div>
          <span className="text-2xl font-extrabold font-headline tracking-tight">Festron</span>
        </Link>
      </div>

      {/* Center: Desktop Navigation */}
      <nav className="hidden md:flex flex-1 justify-center items-center gap-2 text-sm font-medium">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "transition-all duration-300 px-4 py-2 rounded-full",
              pathname === item.href ? "bg-primary/10 text-primary shadow-[0_0_15px_-3px_hsl(var(--primary))] font-semibold" : "text-muted-foreground hover:text-foreground hover:bg-white/5"
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      {/* Right side: User Menu */}
      <div className="flex items-center gap-4">
        {loading ? (
           <div className="h-10 w-10 rounded-full bg-white/10 animate-pulse"></div>
        ) : user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-10 w-10 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 transition-all">
                <Avatar className="h-10 w-10">
                  {user.photoURL && <AvatarImage src={user.photoURL} alt={userName} referrerPolicy="no-referrer" />}
                  <AvatarFallback className="bg-transparent font-semibold text-primary">{initials}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 bg-card/90 backdrop-blur-xl border-white/10 shadow-2xl">
              <DropdownMenuLabel className="font-normal p-3">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-bold leading-none">{userName}</p>
                  <p className="text-xs leading-none text-muted-foreground">{user.email || 'Attendee'}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-white/10" />
              <DropdownMenuItem asChild className="focus:bg-white/10 cursor-pointer transition-colors m-1 rounded-md">
                <Link href="/dashboard/profile">Profile Settings</Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-white/10" />
              <DropdownMenuItem asChild className="focus:bg-destructive/20 text-destructive focus:text-destructive cursor-pointer transition-colors m-1 rounded-md">
                <Link href="/">Secure Logout</Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button asChild variant="default" className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-[0_0_15px_-3px_hsl(var(--primary))] rounded-full px-6">
            <Link href="/login">Sign In</Link>
          </Button>
        )}
      </div>
    </header>
  );
}
