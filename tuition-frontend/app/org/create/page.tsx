'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import axiosInstance from '@/lib/axiosInstance';
import { Organization } from '@/types/user';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Building2, Loader2 } from 'lucide-react';

export default function CreateOrgPage() {
  const router = useRouter();
  const { isInitialized, isAuthenticated, fetchProfile } = useAuth(true);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  if (!isInitialized || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#030308] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-violet-400" />
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Organization name is required');
      return;
    }

    setSaving(true);
    try {
      const res = await axiosInstance.post<{ data: Organization }>('/orgs', {
        name: name.trim(),
        description: description.trim() || undefined,
      });
      await fetchProfile();
      toast.success('Organization created!');
      router.replace(`/org/${res.data.data._id}/dashboard`);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } }).response?.data?.message ||
        'Failed to create organization';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030308] text-white p-6 flex items-center justify-center">
      <div className="w-full max-w-lg space-y-6">
        <Link href="/hub" className="inline-flex items-center gap-2 text-white/50 hover:text-white text-sm transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Hub
        </Link>

        <Card className="bg-white/3 border-white/10">
          <CardHeader>
            <div className="w-12 h-12 rounded-2xl bg-violet-500/15 border border-violet-500/25 flex items-center justify-center mb-2">
              <Building2 className="w-6 h-6 text-violet-400" />
            </div>
            <CardTitle className="text-2xl">Create Organization</CardTitle>
            <CardDescription>
              Launch your tuition or coaching center. You will automatically become the owner of this organization.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Organization / Institute Name</Label>
                <Input
                  placeholder="e.g., Rahul's Math Academy"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="bg-white/5 border-white/10"
                />
              </div>

              <div className="space-y-1.5">
                <Label>
                  Description <span className="text-muted-foreground font-normal">(optional)</span>
                </Label>
                <Textarea
                  placeholder="JEE/NEET Physics & Mathematics classes..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="bg-white/5 border-white/10"
                />
              </div>

              <Button
                type="submit"
                disabled={saving}
                className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Creating...
                  </>
                ) : (
                  'Create Organization'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
