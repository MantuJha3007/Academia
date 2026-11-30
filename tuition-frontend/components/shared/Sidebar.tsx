'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  LayoutDashboard, Users, BookOpen, DollarSign,
  Video, Calendar, Star, BarChart3, LogOut, GraduationCap,
  ArrowLeft, UserCheck, Building2,
} from 'lucide-react';

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  badge?: number;
}

type SidebarProps =
  | {
      mode: 'org';
      orgId: string;
      orgName: string;
      pendingRequestsCount?: number;
    }
  | {
      mode: 'batch';
      batchId: string;
      batchName: string;
      batchRole: 'OWNER' | 'TEACHER' | 'STUDENT';
      orgId?: string;
    };

export function Sidebar(props: SidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();

  let items: NavItem[] = [];
  let portalSubtitle = '';

  if (props.mode === 'org') {
    portalSubtitle = props.orgName;
    items = [
      { href: `/org/${props.orgId}/dashboard`, label: 'Dashboard', icon: LayoutDashboard },
      {
        href: `/org/${props.orgId}/requests`,
        label: 'Join Requests',
        icon: UserCheck,
        badge: props.pendingRequestsCount,
      },
      { href: `/org/${props.orgId}/batches`, label: 'Batches', icon: BookOpen },
      { href: `/org/${props.orgId}/members`, label: 'Members', icon: Users },
      { href: `/org/${props.orgId}/fees`, label: 'Fees', icon: DollarSign },
      { href: `/org/${props.orgId}/payroll`, label: 'Payroll', icon: BarChart3 },
      { href: `/org/${props.orgId}/leave`, label: 'Leave Approvals', icon: Calendar },
    ];
  } else {
    portalSubtitle = `${props.batchName} (${props.batchRole.toLowerCase()})`;
    items = [{ href: `/batch/${props.batchId}`, label: 'Batch Overview', icon: LayoutDashboard }];

    if (props.batchRole === 'TEACHER') {
      items.push(
        { href: `/batch/${props.batchId}/lectures`, label: 'Lectures & Attendance', icon: Video },
        { href: `/batch/${props.batchId}/leave`, label: 'My Leaves', icon: Calendar }
      );
    } else if (props.batchRole === 'STUDENT') {
      items.push(
        { href: `/batch/${props.batchId}/fees`, label: 'Attendance & Fees', icon: DollarSign },
        { href: `/batch/${props.batchId}/review`, label: 'Rate Teacher', icon: Star }
      );
    }
  }

  return (
    <aside className="flex flex-col h-full w-64 bg-card border-r border-border px-4 py-6 gap-5 flex-shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-3 px-2">
        <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center flex-shrink-0">
          <GraduationCap className="w-5 h-5 text-primary-foreground" />
        </div>
        <div className="min-w-0">
          <p className="font-bold text-sm leading-tight">Academia</p>
          <p className="text-xs text-muted-foreground truncate capitalize">{portalSubtitle}</p>
        </div>
      </div>

      {/* Back links */}
      <div className="space-y-1">
        <Link href="/hub">
          <span className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" />
            All Workspaces (Hub)
          </span>
        </Link>
        {props.mode === 'batch' && props.batchRole === 'OWNER' && props.orgId && (
          <Link href={`/org/${props.orgId}/batches`}>
            <span className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
              <Building2 className="w-3.5 h-3.5" />
              Organization Admin
            </span>
          </Link>
        )}
      </div>

      <Separator />

      {/* Nav */}
      <nav className="flex flex-col gap-1 flex-1 overflow-y-auto">
        {items.map((item) => {
          const Icon = item.icon;
          const isExactBatchRoot = props.mode === 'batch' && item.href === `/batch/${props.batchId}`;
          const active = isExactBatchRoot
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(item.href + '/');

          return (
            <Link key={item.href} href={item.href}>
              <span
                className={cn(
                  'flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                  active
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <Badge
                    variant={active ? 'secondary' : 'default'}
                    className="ml-2 h-5 min-w-5 px-1.5 text-[10px] flex items-center justify-center"
                  >
                    {item.badge}
                  </Badge>
                )}
              </span>
            </Link>
          );
        })}
      </nav>

      <Separator />

      {/* User info + logout */}
      <div className="flex items-center gap-3 px-2">
        <Avatar className="w-8 h-8">
          {user?.avatar && <AvatarImage src={user.avatar} alt={user.name} />}
          <AvatarFallback className="text-xs bg-primary/20 text-primary">
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{user?.name}</p>
          <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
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
