
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Ticket, LayoutGrid, PlusCircle, LogOut, Settings, BarChart, Megaphone } from "lucide-react";
import { SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "./ui/sidebar";
import { Separator } from "./ui/separator";

export default function AdminSidebar() {
    const pathname = usePathname();

    return (
        <>
            <SidebarHeader className="p-4">
                <div className="flex items-center gap-2">
                    <Ticket className="w-8 h-8 text-primary" />
                    <span className="text-xl font-bold font-headline">Festron</span>
                </div>
            </SidebarHeader>
            <SidebarContent className="p-2">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild isActive={pathname === '/admin'} tooltip="Dashboard">
                            <Link href="/admin">
                                <LayoutGrid />
                                <span>Dashboard</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild isActive={pathname === '/admin/create-event'} tooltip="Create Event">
                            <Link href="/admin/create-event">
                                <PlusCircle />
                                <span>Create Event</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild isActive={pathname === '/admin/analytics'} tooltip="Analytics">
                            <Link href="/admin/analytics">
                                <BarChart />
                                <span>Analytics</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                     <SidebarMenuItem>
                        <SidebarMenuButton asChild isActive={pathname === '/admin/announcements'} tooltip="Announcements">
                            <Link href="/admin/announcements">
                                <Megaphone />
                                <span>Announcements</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarContent>
            <Separator className="my-2" />
            <SidebarFooter>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild isActive={pathname.startsWith('/admin/settings')} tooltip="Settings">
                            <Link href="#">
                                <Settings />
                                <span>Settings</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild tooltip="Logout">
                            <Link href="/">
                                <LogOut />
                                <span>Logout</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </>
    );
}
