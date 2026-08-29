'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { useFetch } from '@/hooks/useFetch';
import { User } from '@/types/user';
import axiosInstance from '@/lib/axiosInstance';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { UserPlus, Pencil, Trash2, Loader2 } from 'lucide-react';

const ROLE_COLORS: Record<string, string> = {
  OWNER: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  TEACHER: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  STUDENT: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
};

interface UserForm {
  name: string; email: string; password: string;
  role: string; designation: string; hourlyRate: string;
}

const EMPTY_FORM: UserForm = {
  name: '', email: '', password: '', role: 'TEACHER', designation: '', hourlyRate: '',
};

export default function UsersPage() {
  const { data: users, loading, refetch } = useFetch<User[]>('/users');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<UserForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [filterRole, setFilterRole] = useState('ALL');

  const filtered = (users || []).filter(
    (u) => filterRole === 'ALL' || u.role === filterRole
  );

  const handleSave = async () => {
    setSaving(true);
    try {
      await axiosInstance.post('/users/register', {
        ...form,
        hourlyRate: form.hourlyRate ? Number(form.hourlyRate) : undefined,
      });
      toast.success('User registered successfully!');
      setOpen(false);
      setForm(EMPTY_FORM);
      refetch();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message || 'Failed to register user';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (id: string, name: string) => {
    if (!confirm(`Deactivate ${name}?`)) return;
    try {
      await axiosInstance.delete(`/users/${id}`);
      toast.success('User deactivated');
      refetch();
    } catch {
      toast.error('Failed to deactivate user');
    }
  };

  const field = (key: keyof UserForm) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((p) => ({ ...p, [key]: e.target.value })),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Users</h1>
          <p className="text-muted-foreground mt-1">Manage teachers, students, and staff</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <UserPlus className="w-4 h-4 mr-2" />
              Add User
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Register New User</DialogTitle>
              <DialogDescription>Add a teacher, student or staff member</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5 col-span-2">
                  <Label>Full Name</Label>
                  <Input placeholder="John Doe" {...field('name')} />
                </div>
                <div className="space-y-1.5 col-span-2">
                  <Label>Email</Label>
                  <Input type="email" placeholder="john@academia.com" {...field('email')} />
                </div>
                <div className="space-y-1.5 col-span-2">
                  <Label>Password</Label>
                  <Input type="password" placeholder="••••••••" {...field('password')} />
                </div>
                <div className="space-y-1.5">
                  <Label>Role</Label>
                  <Select value={form.role} onValueChange={(v) => v && setForm((p) => ({ ...p, role: v }))}>
                    <SelectTrigger>
                      <span>{form.role === 'TEACHER' ? 'Teacher' : form.role === 'STUDENT' ? 'Student' : 'Owner'}</span>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="TEACHER">Teacher</SelectItem>
                      <SelectItem value="STUDENT">Student</SelectItem>
                      <SelectItem value="OWNER">Owner</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Designation</Label>
                  <Input placeholder="Math Teacher" {...field('designation')} />
                </div>
                {form.role === 'TEACHER' && (
                  <div className="space-y-1.5 col-span-2">
                    <Label>Hourly Rate (₹)</Label>
                    <Input type="number" placeholder="500" {...field('hourlyRate')} />
                  </div>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={handleSave} disabled={saving}>
                {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Register
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader className="pb-4 flex flex-row items-center justify-between">
          <CardTitle className="text-lg">All Users ({filtered.length})</CardTitle>
          <Select value={filterRole} onValueChange={(v) => v && setFilterRole(v)}>
            <SelectTrigger className="w-36">
              <span>{filterRole === 'ALL' ? 'All Roles' : filterRole === 'OWNER' ? 'Owner' : filterRole === 'TEACHER' ? 'Teacher' : 'Student'}</span>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Roles</SelectItem>
              <SelectItem value="OWNER">Owner</SelectItem>
              <SelectItem value="TEACHER">Teacher</SelectItem>
              <SelectItem value="STUDENT">Student</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1,2,3,4].map(i => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Designation</TableHead>
                  <TableHead>Hourly Rate</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">{u.name}</TableCell>
                    <TableCell className="text-muted-foreground">{u.email}</TableCell>
                    <TableCell>
                      <span className={`text-xs px-2 py-1 rounded-full border font-medium ${ROLE_COLORS[u.role]}`}>
                        {u.role}
                      </span>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{u.designation || '—'}</TableCell>
                    <TableCell>{u.hourlyRate ? `₹${u.hourlyRate}/hr` : '—'}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDeactivate(u.id, u.name)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                      No users found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
