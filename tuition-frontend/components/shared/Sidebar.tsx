'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import {
  LayoutDashboard, Users, BookOpen, DollarSign, ClipboardList,
  Video, Calendar, Star, BarChart3, LogOut, GraduationCap,
} from 'lucide-react';
import { UserRole } from '@/types/user';

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
}

const NAV_ITEMS: Record<UserRole, NavItem[]> = {
  OWNER: [
    { href: '/owner/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/owner/users', label: 'Users', icon: Users },
    { href: '/owner/batches', label: 'Batches', icon: BookOpen },
    { href: '/owner/fees', label: 'Fees', icon: DollarSign },
    { href: '/owner/payroll', label: 'Payroll', icon: BarChart3 },
    { href: '/owner/leave', label: 'Leave', icon: Calendar },
  ],
  TEACHER: [
    { href: '/teacher/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/teacher/lecture', label: 'Lecture Log', icon: Video },
    { href: '/teacher/leave', label: 'Leave', icon: Calendar },
  ],
  STUDENT: [
    { href: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/student/fees', label: 'My Fees', icon: DollarSign },
    { href: '/student/review', label: 'Rate Teacher', icon: Star },
  ],
};

interface SidebarProps {
  role: UserRole;
}

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const items = NAV_ITEMS[role];

  return (
    <aside className="flex flex-col h-full w-64 bg-card border-r border-border px-4 py-6 gap-6">
      {/* Logo */}
      <div className="flex items-center gap-3 px-2">
        <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
          <GraduationCap className="w-5 h-5 text-primary-foreground" />
        </div>
        <div>
          <p className="font-bold text-sm leading-tight">Academia</p>
          <p className="text-xs text-muted-foreground capitalize">{role.toLowerCase()} portal</p>
        </div>
      </div>

      <Separator />

      {/* Nav */}
      <nav className="flex flex-col gap-1 flex-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link key={item.href} href={item.href}>
              <span
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                  active
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      <Separator />

      {/* User info + logout */}
      <div className="flex items-center gap-3 px-2">
        <Avatar className="w-8 h-8">
          <AvatarFallback className="text-xs bg-primary/20 text-primary">
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{user?.name}</p>
          <p className="text-xs text-muted-foreground truncate">{user?.designation || role}</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={logout}
          className="text-muted-foreground hover:text-destructive flex-shrink-0"
          title="Logout"
        >
          <LogOut className="w-4 h-4" />
        </Button>
      </div>
    </aside>
  );
}
