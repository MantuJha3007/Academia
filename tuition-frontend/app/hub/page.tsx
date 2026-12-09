'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';
import { useFetch } from '@/hooks/useFetch';
import { EnrollmentRequest, Organization, PopulatedBatchSummary } from '@/types/user';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Building2, GraduationCap, BookOpen, Plus, Ticket,
  ArrowRight, LogOut, ShieldAlert, Clock,
} from 'lucide-react';

export default function HubPage() {
  const { user, isInitialized, isAuthenticated, organizations, enrollments, fetchProfile, logout, logoutAll } =
    useAuth(true);

  const { data: myOrgs, loading: orgsLoading } = useFetch<Organization[]>('/orgs/mine');
  const { data: myRequests } = useFetch<EnrollmentRequest[]>('/enroll/my-requests');

  useEffect(() => {
    if (isInitialized && isAuthenticated) {
      fetchProfile().catch(() => {});
    }
  }, [isInitialized, isAuthenticated, fetchProfile]);

  if (!isInitialized || !isAuthenticated || !user) {
    return (
      <div className="min-h-screen bg-background p-8 flex items-center justify-center">
        <div className="w-full max-w-6xl space-y-6">
          <Skeleton className="h-20 w-full rounded-xl" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Skeleton className="h-48 rounded-xl" />
            <Skeleton className="h-48 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  const orgList = myOrgs || organizations;
  const pendingRequests = (myRequests || []).filter((r) => r.status === 'PENDING');
  const teacherEnrollments = enrollments.filter((e) => e.role === 'TEACHER');
  const studentEnrollments = enrollments.filter((e) => e.role === 'STUDENT');

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top Navbar */}
      <header className="border-b border-border bg-card/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center flex-shrink-0">
              <GraduationCap className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg tracking-tight">Academia Hub</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2.5 pr-3 border-r border-border">
              <Avatar className="w-8 h-8">
                {user.avatar && <AvatarImage src={user.avatar} alt={user.name} />}
                <AvatarFallback className="bg-primary/20 text-primary text-xs">
                  {user.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="text-right">
                <p className="text-xs font-semibold leading-none">{user.name}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{user.email}</p>
              </div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={logoutAll}
              className="text-xs text-muted-foreground hover:text-amber-400"
              title="Revoke all sessions across every device"
            >
              <ShieldAlert className="w-3.5 h-3.5 mr-1.5" />
              <span className="hidden sm:inline">Logout All</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={logout}
              className="text-xs"
            >
              <LogOut className="w-3.5 h-3.5 mr-1.5" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Welcome + Primary Actions */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card>
            <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold">Welcome, {user.name}</h1>
                <p className="text-muted-foreground text-sm mt-1">
                  Manage your own coaching organizations or open batches where you teach or study.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href="/join">
                  <Button variant="outline">
                    <Ticket className="w-4 h-4 mr-2 text-blue-500" />
                    Join with Invite Code
                  </Button>
                </Link>
                <Link href="/org/create">
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Organization
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Pending Requests Alert */}
        {pendingRequests.length > 0 && (
          <Card className="border-amber-500/30 bg-amber-500/5">
            <CardContent className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-amber-500/10">
                  <Clock className="w-5 h-5 text-amber-500 flex-shrink-0" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">
                    You have {pendingRequests.length} pending batch join request{pendingRequests.length > 1 ? 's' : ''}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Waiting for the organization owner to approve your enrollment.
                  </p>
                </div>
              </div>
              <Link href="/join">
                <Button size="sm" variant="outline" className="border-amber-500/30 text-amber-400 hover:bg-amber-500/10">
                  View Status
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {/* Section 1: My Organizations */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-purple-500/10">
                <Building2 className="w-4 h-4 text-purple-500" />
              </div>
              <h2 className="text-xl font-bold">My Organizations (Owner)</h2>
            </div>
            <Link href="/org/create" className="text-xs text-muted-foreground hover:text-foreground font-medium transition-colors">
              + New Organization
            </Link>
          </div>

          {orgsLoading && orgList.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2].map((i) => <Skeleton key={i} className="h-36 rounded-xl" />)}
            </div>
          ) : orgList.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-10 text-center space-y-3">
                <Building2 className="w-10 h-10 mx-auto text-muted-foreground/40" />
                <div>
                  <p className="font-medium text-foreground">You haven&apos;t created an organization yet</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Want to run your own tuition or coaching business? Start one anytime.
                  </p>
                </div>
                <Link href="/org/create">
                  <Button size="sm" className="mt-2">
                    <Plus className="w-4 h-4 mr-1.5" /> Create Organization
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {orgList.map((org) => (
                <Link key={org._id} href={`/org/${org._id}/dashboard`}>
                  <Card className="h-full hover:border-foreground/25 hover:bg-muted/30 transition-all cursor-pointer group">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-lg group-hover:text-foreground transition-colors">
                          {org.name}
                        </CardTitle>
                        <Badge variant="outline" className="border-purple-500/30 text-purple-400 bg-purple-500/10">
                          Owner
                        </Badge>
                      </div>
                      <CardDescription className="line-clamp-2">
                        {org.description || 'Tuition & coaching institute'}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-2 flex items-center justify-between text-xs text-muted-foreground">
                      <div className="flex items-center gap-3">
                        <span>{org.batchCount ?? 0} batch(es)</span>
                        {org.pendingRequestsCount !== undefined && org.pendingRequestsCount > 0 && (
                          <Badge variant="outline" className="border-amber-500/30 text-amber-400 bg-amber-500/10">
                            {org.pendingRequestsCount} pending
                          </Badge>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 text-foreground font-medium group-hover:translate-x-0.5 transition-transform">
                        Open <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Section 2: Enrolled Batches (Teacher & Student) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <BookOpen className="w-4 h-4 text-blue-500" />
              </div>
              <h2 className="text-xl font-bold">My Enrolled Batches</h2>
            </div>
            <Link href="/join" className="text-xs text-muted-foreground hover:text-foreground font-medium transition-colors">
              + Join with Invite Code
            </Link>
          </div>

          {enrollments.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-10 text-center space-y-3">
                <Ticket className="w-10 h-10 mx-auto text-muted-foreground/40" />
                <div>
                  <p className="font-medium text-foreground">You&apos;re not enrolled in any batch yet</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Ask your institute owner for a batch invite code to join as a Teacher or Student.
                  </p>
                </div>
                <Link href="/join">
                  <Button size="sm" variant="outline" className="mt-2">
                    <Ticket className="w-4 h-4 mr-1.5 text-blue-500" /> Enter Invite Code
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {teacherEnrollments.length > 0 && (
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                    Teaching ({teacherEnrollments.length})
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {teacherEnrollments.map((enrollment) => {
                      const batch = enrollment.batchId as PopulatedBatchSummary;
                      if (!batch || typeof batch === 'string') return null;
                      const orgName =
                        typeof batch.organizationId === 'object' ? batch.organizationId?.name : '';
                      return (
                        <Link key={enrollment._id} href={`/batch/${batch._id}`}>
                          <Card className="h-full hover:border-blue-500/40 hover:bg-muted/30 transition-all cursor-pointer group">
                            <CardHeader className="pb-2">
                              <div className="flex items-start justify-between gap-2">
                                <CardTitle className="text-base group-hover:text-blue-400 transition-colors">
                                  {batch.name}
                                </CardTitle>
                                <Badge variant="outline" className="border-blue-500/30 text-blue-400 bg-blue-500/10">
                                  Teacher
                                </Badge>
                              </div>
                              <CardDescription>
                                {batch.standard} · {batch.subject}
                              </CardDescription>
                            </CardHeader>
                            <CardContent className="pt-2 flex items-center justify-between text-xs text-muted-foreground">
                              <span className="truncate">{orgName || 'Organization'}</span>
                              <span className="inline-flex items-center gap-1 text-blue-400 font-medium group-hover:translate-x-0.5 transition-transform">
                                Open <ArrowRight className="w-3.5 h-3.5" />
                              </span>
                            </CardContent>
                          </Card>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}

              {studentEnrollments.length > 0 && (
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-green-400">
                    Studying ({studentEnrollments.length})
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {studentEnrollments.map((enrollment) => {
                      const batch = enrollment.batchId as PopulatedBatchSummary;
                      if (!batch || typeof batch === 'string') return null;
                      const orgName =
                        typeof batch.organizationId === 'object' ? batch.organizationId?.name : '';
                      return (
                        <Link key={enrollment._id} href={`/batch/${batch._id}`}>
                          <Card className="h-full hover:border-green-500/40 hover:bg-muted/30 transition-all cursor-pointer group">
                            <CardHeader className="pb-2">
                              <div className="flex items-start justify-between gap-2">
                                <CardTitle className="text-base group-hover:text-green-400 transition-colors">
                                  {batch.name}
                                </CardTitle>
                                <Badge variant="outline" className="border-green-500/30 text-green-400 bg-green-500/10">
                                  Student
                                </Badge>
                              </div>
                              <CardDescription>
                                {batch.standard} · {batch.subject}
                              </CardDescription>
                            </CardHeader>
                            <CardContent className="pt-2 flex items-center justify-between text-xs text-muted-foreground">
                              <span className="truncate">{orgName || 'Organization'}</span>
                              <span className="inline-flex items-center gap-1 text-green-400 font-medium group-hover:translate-x-0.5 transition-transform">
                                Open <ArrowRight className="w-3.5 h-3.5" />
                              </span>
                            </CardContent>
                          </Card>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
