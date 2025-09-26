'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CalendarClock, Home, PlusCircle, User } from 'lucide-react';

import {
  Sidebar,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { AISpeakLogo } from './icons';

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <>
      <SidebarHeader>
        <div className="flex items-center gap-2">
          <Link href="/dashboard" className="flex items-center gap-2 group-data-[collapsible=icon]:hidden">
             <AISpeakLogo className="h-8 w-8 text-primary" />
            <span className="text-lg font-semibold">AISpeak</span>
          </Link>
        </div>
      </SidebarHeader>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            asChild
            isActive={pathname === '/dashboard'}
            tooltip={{ children: 'Dashboard' }}
          >
            <Link href="/dashboard">
              <Home />
              <span>Dashboard</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton
            asChild
            isActive={pathname.startsWith('/dashboard/interview/new')}
            tooltip={{ children: 'New Interview' }}
          >
            <Link href="/dashboard/interview/new">
              <PlusCircle />
              <span>New Interview</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton
            asChild
            isActive={pathname.startsWith('/dashboard/schedule')}
            tooltip={{ children: 'My Schedule' }}
          >
            <Link href="/dashboard/schedule">
              <CalendarClock />
              <span>My Schedule</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
      <SidebarFooter>
         <SidebarMenu>
            <SidebarMenuItem>
                <SidebarMenuButton tooltip={{ children: 'Account' }}>
                    <User />
                    <span>My Account</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
         </SidebarMenu>
      </SidebarFooter>
    </>
  );
}
