'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CalendarClock, Home, LogOut, PlusCircle, User } from 'lucide-react';
import {
  Sidebar,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { AISpeakLogo } from './icons';
import { useSession } from './session-provider';
import { logout } from '@/lib/actions';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

export function AppSidebar() {
  const pathname = usePathname();
  const { user } = useSession();

  const getInitials = (name?: string | null) => {
    if (!name) return 'U';
    return name.split(' ').map((n) => n[0]).join('');
  }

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
      <SidebarMenu className="flex-1">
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
                <div className="flex items-center gap-2 p-2">
                    <Avatar className="h-8 w-8">
                        <AvatarImage src={user?.photoURL || undefined} alt={user?.displayName || 'User'} />
                        <AvatarFallback>{getInitials(user?.displayName)}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col group-data-[collapsible=icon]:hidden">
                        <span className="text-sm font-semibold truncate">{user?.displayName || 'User'}</span>
                        <span className="text-xs text-muted-foreground truncate">{user?.email}</span>
                    </div>
                </div>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <form action={logout}>
                    <SidebarMenuButton tooltip={{ children: 'Logout' }} className="w-full">
                        <LogOut />
                        <span>Logout</span>
                    </SidebarMenuButton>
                </form>
            </SidebarMenuItem>
         </SidebarMenu>
      </SidebarFooter>
    </>
  );
}
