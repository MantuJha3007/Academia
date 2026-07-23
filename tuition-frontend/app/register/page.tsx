'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import axios from 'axios';
import { useAuthStore } from '@/store/authStore';
import { AuthUser } from '@/types/user';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  GraduationCap, Eye, EyeOff, Loader2, ArrowLeft,
  Shield, BookOpen, ChevronRight, CheckCircle,
} from 'lucide-react';

/* ─── Types ──────────────────────────────────────────── */
interface PublicBatch {
  _id: string;
  name: string;
  standard: string;
  subject: string;
  totalCourseFee: number;
}

/* ─── Role Config ────────────────────────────────────── */
const ROLE_CONFIG = {
  owner: {
    label: 'Owner',
    desc: 'Register your tuition institute',
    icon: Shield,
    gradient: 'from-violet-600 to-indigo-600',
    border: 'border-violet-500/20',
    bg: 'bg-violet-500/10',
    text: 'text-violet-400',
    shadow: 'shadow-violet-500/25',
    blob1: 'bg-violet-600',
    blob2: 'bg-indigo-600',
    perks: ['Full financial dashboard', 'Manage teachers & students', 'Auto payroll & fee tracking'],
  },
  teacher: {
    label: 'Teacher',
    desc: 'Join an institute as a teacher',
    icon: BookOpen,
    gradient: 'from-blue-600 to-indigo-600',
    border: 'border-blue-500/20',
    bg: 'bg-blue-500/10',
    text: 'text-blue-400',
    shadow: 'shadow-blue-500/25',
    blob1: 'bg-blue-600',
    blob2: 'bg-cyan-600',
    perks: ['Log lectures & attendance', 'Apply for leave online', 'Auto payroll calculation'],
  },
  student: {
    label: 'Student',
    desc: 'Enroll in a batch and start learning',
    icon: GraduationCap,
    gradient: 'from-green-600 to-teal-600',
    border: 'border-green-500/20',
    bg: 'bg-green-500/10',
    text: 'text-green-400',
    shadow: 'shadow-green-500/25',
    blob1: 'bg-green-600',
    blob2: 'bg-teal-600',
    perks: ['Track attendance live', 'View fee dues & history', 'Rate your teachers'],
  },
};

type RoleKey = keyof typeof ROLE_CONFIG;

/* ─── Form Fields per role ───────────────────────────── */
interface OwnerForm  { name: string; email: string; designation: string; password: string; confirm: string }
interface TeacherForm { name: string; email: string; designation: string; hourlyRate: string; password: string; confirm: string }
interface StudentForm { name: string; email: string; batchId: string; password: string; confirm: string }

/* ─── Register Form ──────────────────────────────────── */
function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { login } = useAuthStore();

  const rawRole = params.get('role') as RoleKey | null;
  const activeRole: RoleKey = rawRole && ROLE_CONFIG[rawRole] ? rawRole : 'owner';
  const config = ROLE_CONFIG[activeRole];
  const RoleIcon = config.icon;

  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [batches, setBatches] = useState<PublicBatch[]>([]);
  const [batchLoading, setBatchLoading] = useState(false);

  // Per-role form state
  const [ownerForm, setOwnerForm] = useState<OwnerForm>({ name: '', email: '', designation: 'Principal', password: '', confirm: '' });
  const [teacherForm, setTeacherForm] = useState<TeacherForm>({ name: '', email: '', designation: '', hourlyRate: '', password: '', confirm: '' });
  const [studentForm, setStudentForm] = useState<StudentForm>({ name: '', email: '', batchId: '', password: '', confirm: '' });

  // Fetch public batches for student form
  useEffect(() => {
    if (activeRole === 'student') {
      setBatchLoading(true);
      axios.get(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/public/batches`)
        .then(r => setBatches(r.data.data || []))
        .catch(() => setBatches([]))
        .finally(() => setBatchLoading(false));
    }
  }, [activeRole]);

  const getPayload = () => {
    if (activeRole === 'owner') return { ...ownerForm, role: 'OWNER' };
    if (activeRole === 'teacher') return { ...teacherForm, role: 'TEACHER' };
    return { ...studentForm, role: 'STUDENT' };
  };

  const getConfirm = () => {
    if (activeRole === 'owner') return ownerForm.confirm;
    if (activeRole === 'teacher') return teacherForm.confirm;
    return studentForm.confirm;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = getPayload();
    if ((payload as { confirm: string }).confirm !== (payload as { password: string }).password) {
      toast.error('Passwords do not match');
      return;
    }
    if ((payload as { password: string }).password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post<{ data: { token: string; user: AuthUser } }>(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/auth/register`,
        payload
      );
      const { token, user } = res.data.data;
      login(user, token);
      toast.success(`Welcome, ${user.name}! Account created successfully 🎉`);
      const routes = { OWNER: '/owner/dashboard', TEACHER: '/teacher/dashboard', STUDENT: '/student/dashboard' };
      router.replace(routes[user.role]);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message || 'Registration failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const inputClass = 'bg-white/5 border-white/10 text-white placeholder:text-white/25 focus:border-white/30 rounded-xl h-11';

  return (
    <div className="min-h-screen bg-[#030308] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background blobs */}
      <motion.div
        className={`absolute top-[-120px] left-[-120px] w-[500px] h-[500px] rounded-full blur-3xl opacity-15 ${config.blob1}`}
        animate={{ scale: [1, 1.12, 1], rotate: [0, 8, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className={`absolute bottom-[-60px] right-[-100px] w-[400px] h-[400px] rounded-full blur-3xl opacity-10 ${config.blob2}`}
        animate={{ scale: [1, 1.15, 1], rotate: [0, -8, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
      />

      <div className="w-full max-w-5xl relative z-10">
        {/* Back */}
        <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
          <Link href="/landing" className="inline-flex items-center gap-2 text-white/40 hover:text-white/70 text-sm mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to home
          </Link>
        </motion.div>

        {/* Role Tabs */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex gap-2 mb-6 p-1 bg-white/5 rounded-2xl border border-white/8"
        >
          {(Object.keys(ROLE_CONFIG) as RoleKey[]).map((r) => {
            const c = ROLE_CONFIG[r];
            const Icon = c.icon;
            return (
              <Link
                key={r}
                href={`/register?role=${r}`}
                className={`flex-1 flex items-center justify-center gap-1.5 py-3 rounded-xl text-sm font-semibold transition-all ${
                  activeRole === r
                    ? `bg-gradient-to-r ${c.gradient} text-white shadow-lg`
                    : 'text-white/40 hover:text-white/70'
                }`}
              >
                <Icon className="w-4 h-4" />
                {c.label}
              </Link>
            );
          })}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* ── Left: Perks Panel ── */}
          <motion.div
            key={activeRole + '-perks'}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-2 flex flex-col justify-center gap-6"
          >
            {/* Icon + title */}
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${config.gradient} flex items-center justify-center shadow-xl ${config.shadow}`}>
                <RoleIcon className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">{config.label} Register</h1>
                <p className={`text-sm ${config.text}`}>{config.desc}</p>
              </div>
            </div>

            {/* Perks */}
            <div className="space-y-3">
              {config.perks.map((perk) => (
                <div key={perk} className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded-full ${config.bg} flex items-center justify-center flex-shrink-0`}>
                    <CheckCircle className={`w-3 h-3 ${config.text}`} />
                  </div>
                  <span className="text-white/60 text-sm">{perk}</span>
                </div>
              ))}
            </div>

            {/* Switch to Login */}
            <div className={`p-4 rounded-xl ${config.bg} border ${config.border}`}>
              <p className="text-white/60 text-sm">Already have an account?</p>
              <Link
                href={`/login?role=${activeRole}`}
                className={`flex items-center gap-1.5 mt-1.5 text-sm font-semibold ${config.text} hover:opacity-80 transition-opacity`}
              >
                Sign in as {config.label} <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </motion.div>

          {/* ── Right: Form ── */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeRole + '-form'}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-3 bg-white/3 border border-white/10 backdrop-blur-2xl rounded-3xl p-8 shadow-2xl"
            >
              <h2 className="text-lg font-bold text-white mb-6">
                Create your {config.label} account
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* ── OWNER FORM ── */}
                {activeRole === 'owner' && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5 col-span-2">
                        <Label className="text-white/60 text-xs uppercase tracking-wide">Full Name</Label>
                        <Input className={inputClass} placeholder="Mantu Jha" value={ownerForm.name}
                          onChange={e => setOwnerForm(p => ({ ...p, name: e.target.value }))} required />
                      </div>
                      <div className="space-y-1.5 col-span-2">
                        <Label className="text-white/60 text-xs uppercase tracking-wide">Email Address</Label>
                        <Input className={inputClass} type="email" placeholder="owner@institute.com" value={ownerForm.email}
                          onChange={e => setOwnerForm(p => ({ ...p, email: e.target.value }))} required />
                      </div>
                      <div className="space-y-1.5 col-span-2">
                        <Label className="text-white/60 text-xs uppercase tracking-wide">Designation</Label>
                        <Input className={inputClass} placeholder="Principal / Director / Founder" value={ownerForm.designation}
                          onChange={e => setOwnerForm(p => ({ ...p, designation: e.target.value }))} />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-white/60 text-xs uppercase tracking-wide">Password</Label>
                        <div className="relative">
                          <Input className={`${inputClass} pr-10`} type={showPass ? 'text' : 'password'} placeholder="••••••••" value={ownerForm.password}
                            onChange={e => setOwnerForm(p => ({ ...p, password: e.target.value }))} required />
                          <button type="button" onClick={() => setShowPass(!showPass)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60">
                            {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-white/60 text-xs uppercase tracking-wide">Confirm Password</Label>
                        <Input className={inputClass} type="password" placeholder="••••••••" value={ownerForm.confirm}
                          onChange={e => setOwnerForm(p => ({ ...p, confirm: e.target.value }))} required />
                      </div>
                    </div>
                  </>
                )}

                {/* ── TEACHER FORM ── */}
                {activeRole === 'teacher' && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5 col-span-2">
                        <Label className="text-white/60 text-xs uppercase tracking-wide">Full Name</Label>
                        <Input className={inputClass} placeholder="Priya Sharma" value={teacherForm.name}
                          onChange={e => setTeacherForm(p => ({ ...p, name: e.target.value }))} required />
                      </div>
                      <div className="space-y-1.5 col-span-2">
                        <Label className="text-white/60 text-xs uppercase tracking-wide">Email Address</Label>
                        <Input className={inputClass} type="email" placeholder="teacher@institute.com" value={teacherForm.email}
                          onChange={e => setTeacherForm(p => ({ ...p, email: e.target.value }))} required />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-white/60 text-xs uppercase tracking-wide">Designation</Label>
                        <Input className={inputClass} placeholder="Math Teacher" value={teacherForm.designation}
                          onChange={e => setTeacherForm(p => ({ ...p, designation: e.target.value }))} />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-white/60 text-xs uppercase tracking-wide">Hourly Rate (₹)</Label>
                        <Input className={inputClass} type="number" placeholder="500" value={teacherForm.hourlyRate}
                          onChange={e => setTeacherForm(p => ({ ...p, hourlyRate: e.target.value }))} />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-white/60 text-xs uppercase tracking-wide">Password</Label>
                        <div className="relative">
                          <Input className={`${inputClass} pr-10`} type={showPass ? 'text' : 'password'} placeholder="••••••••" value={teacherForm.password}
                            onChange={e => setTeacherForm(p => ({ ...p, password: e.target.value }))} required />
                          <button type="button" onClick={() => setShowPass(!showPass)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60">
                            {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-white/60 text-xs uppercase tracking-wide">Confirm Password</Label>
                        <Input className={inputClass} type="password" placeholder="••••••••" value={teacherForm.confirm}
                          onChange={e => setTeacherForm(p => ({ ...p, confirm: e.target.value }))} required />
                      </div>
                    </div>
                  </>
                )}

                {/* ── STUDENT FORM ── */}
                {activeRole === 'student' && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5 col-span-2">
                        <Label className="text-white/60 text-xs uppercase tracking-wide">Full Name</Label>
                        <Input className={inputClass} placeholder="Aarav Singh" value={studentForm.name}
                          onChange={e => setStudentForm(p => ({ ...p, name: e.target.value }))} required />
                      </div>
                      <div className="space-y-1.5 col-span-2">
                        <Label className="text-white/60 text-xs uppercase tracking-wide">Email Address</Label>
                        <Input className={inputClass} type="email" placeholder="student@mail.com" value={studentForm.email}
                          onChange={e => setStudentForm(p => ({ ...p, email: e.target.value }))} required />
                      </div>

                      {/* Batch selection */}
                      <div className="space-y-1.5 col-span-2">
                        <Label className="text-white/60 text-xs uppercase tracking-wide">Select Batch</Label>
                        {batchLoading ? (
                          <div className="h-11 rounded-xl bg-white/5 border border-white/10 flex items-center px-4">
                            <Loader2 className="w-4 h-4 animate-spin text-white/30 mr-2" />
                            <span className="text-white/30 text-sm">Loading batches…</span>
                          </div>
                        ) : batches.length === 0 ? (
                          <div className="h-11 rounded-xl bg-white/5 border border-white/10 flex items-center px-4">
                            <span className="text-white/30 text-sm">No batches available yet — ask your owner to create one.</span>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto pr-1">
                            {batches.map(b => (
                              <button
                                key={b._id}
                                type="button"
                                onClick={() => setStudentForm(p => ({ ...p, batchId: p.batchId === b._id ? '' : b._id }))}
                                className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                                  studentForm.batchId === b._id
                                    ? 'border-green-500/40 bg-green-500/10'
                                    : 'border-white/10 bg-white/3 hover:border-white/20 hover:bg-white/5'
                                }`}
                              >
                                <div>
                                  <p className="text-sm font-medium text-white">{b.name}</p>
                                  <p className="text-xs text-white/40">{b.standard} · {b.subject} · ₹{b.totalCourseFee.toLocaleString()}</p>
                                </div>
                                {studentForm.batchId === b._id && (
                                  <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                                )}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <Label className="text-white/60 text-xs uppercase tracking-wide">Password</Label>
                        <div className="relative">
                          <Input className={`${inputClass} pr-10`} type={showPass ? 'text' : 'password'} placeholder="••••••••" value={studentForm.password}
                            onChange={e => setStudentForm(p => ({ ...p, password: e.target.value }))} required />
                          <button type="button" onClick={() => setShowPass(!showPass)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60">
                            {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-white/60 text-xs uppercase tracking-wide">Confirm Password</Label>
                        <Input className={inputClass} type="password" placeholder="••••••••" value={studentForm.confirm}
                          onChange={e => setStudentForm(p => ({ ...p, confirm: e.target.value }))} required />
                      </div>
                    </div>
                  </>
                )}

                {/* Submit */}
                <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} className="pt-2">
                  <Button
                    type="submit"
                    disabled={loading}
                    className={`w-full py-5 text-base font-semibold rounded-xl bg-gradient-to-r ${config.gradient} text-white shadow-lg ${config.shadow} hover:opacity-90 transition-opacity`}
                  >
                    {loading
                      ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Creating account…</>
                      : `Create ${config.label} Account`}
                  </Button>
                </motion.div>
              </form>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#030308] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
      </div>
    }>
      <RegisterForm />
    </Suspense>
  );
}
