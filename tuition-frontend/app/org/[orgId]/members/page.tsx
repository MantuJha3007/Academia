'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { useFetch } from '@/hooks/useFetch';
import { OrgMemberUser } from '@/types/user';
import axiosInstance from '@/lib/axiosInstance';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { UserPlus, Pencil, Trash2, Loader2 } from 'lucide-react';

const ROLE_COLORS: Record<string, string> = {
  TEACHER: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  STUDENT: 'bg-green-500/20 text-green-400 border-green-500/30',
};

export default function OrgMembersPage() {
  const params = useParams<{ orgId: string }>();
  const orgId = params?.orgId || '';

  const [filterRole, setFilterRole] = useState<'ALL' | 'TEACHER' | 'STUDENT'>('ALL');
  const queryUrl = orgId
    ? `/users?orgId=${orgId}${filterRole !== 'ALL' ? `&role=${filterRole}` : ''}`
    : null;
  const { data: members, loading, refetch } = useFetch<OrgMemberUser[]>(queryUrl);

  const [editUser, setEditUser] = useState<OrgMemberUser | null>(null);
  const [designation, setDesignation] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [saving, setSaving] = useState(false);

  const openEdit = (u: OrgMemberUser) => {
    setEditUser(u);
    setDesignation(u.designation || '');
    setHourlyRate(u.hourlyRate ? String(u.hourlyRate) : '');
  };

  const handleSaveEdit = async () => {
    if (!editUser) return;
    setSaving(true);
    try {
      await axiosInstance.put(`/users/${editUser._id}`, {
        designation: designation.trim() || undefined,
        hourlyRate: hourlyRate ? Number(hourlyRate) : undefined,
      });
      toast.success('Member details updated');
      setEditUser(null);
      refetch();
    } catch {
      toast.error('Failed to update member');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveFromOrg = async (userId: string, name: string) => {
    if (!confirm(`Remove ${name} from all batches in this organization?`)) return;
    try {
      await axiosInstance.delete(`/users/${userId}?orgId=${orgId}`);
      toast.success(`${name} removed from organization`);
      refetch();
    } catch {
      toast.error('Failed to remove member');
    }
  };

  const list = members || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Members</h1>
          <p className="text-muted-foreground mt-1">
            Teachers and students enrolled across batches in this organization
          </p>
        </div>
        <Link href={`/org/${orgId}/requests`}>
          <Button>
            <UserPlus className="w-4 h-4 mr-2" />
            Add / Approve Members
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader className="pb-4 flex flex-row items-center justify-between">
          <CardTitle className="text-lg">All Members ({list.length})</CardTitle>
          <Select
            value={filterRole}
            onValueChange={(v) => v && setFilterRole(v as 'ALL' | 'TEACHER' | 'STUDENT')}
          >
            <SelectTrigger className="w-36">
              <span>
                {filterRole === 'ALL'
                  ? 'All Roles'
                  : filterRole === 'TEACHER'
                  ? 'Teachers'
                  : 'Students'}
              </span>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Roles</SelectItem>
              <SelectItem value="TEACHER">Teachers</SelectItem>
              <SelectItem value="STUDENT">Students</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Batches &amp; Roles</TableHead>
                  <TableHead>Designation</TableHead>
                  <TableHead>Hourly Rate</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.map((u) => (
                  <TableRow key={u._id}>
                    <TableCell className="font-medium">{u.name}</TableCell>
                    <TableCell className="text-muted-foreground">{u.email}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1.5">
                        {u.enrollments.map((e) => (
                          <Badge
                            key={e.enrollmentId}
                            variant="outline"
                            className={`text-[11px] ${ROLE_COLORS[e.role]}`}
                          >
                            {e.batch?.name} ({e.role})
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{u.designation || '—'}</TableCell>
                    <TableCell>{u.hourlyRate ? `₹${u.hourlyRate}/hr` : '—'}</TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(u)} title="Edit rate/designation">
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => handleRemoveFromOrg(u._id, u.name)}
                          title="Remove from organization"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {list.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                      No members enrolled yet. Share a batch invite code or direct-add someone!
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Edit Rate / Designation Dialog */}
      <Dialog open={Boolean(editUser)} onOpenChange={(o) => !o && setEditUser(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Edit Member — {editUser?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Designation</Label>
              <Input
                placeholder="Mathematics Faculty"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Hourly Rate (₹)</Label>
              <Input
                type="number"
                placeholder="500"
                value={hourlyRate}
                onChange={(e) => setHourlyRate(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditUser(null)}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit} disabled={saving}>
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
