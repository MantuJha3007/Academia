'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/authStore';
import axiosInstance from '@/lib/axiosInstance';
import { AuthUser } from '@/types/user';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GraduationCap, Eye, EyeOff, Loader2, ArrowLeft, Shield, BookOpen } from 'lucide-react';

const ROLE_CONFIG = {
  owner: {
    label: 'Owner',
    desc: 'Admin & management portal',
    icon: Shield,
    color: 'text-violet-400',
    bg: 'bg-violet-500/10',
    border: 'border-violet-500/20',
    gradient: 'from-violet-600 to-indigo-600',
    shadow: 'shadow-violet-500/25',
    demo: { email: 'owner@academia.com', password: 'owner123' },
  },
  teacher: {
    label: 'Teacher',
    desc: 'Lectures & attendance portal',
    icon: BookOpen,
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/20',
    gradient: 'from-blue-600 to-indigo-600',
    shadow: 'shadow-blue-500/25',
    demo: { email: 'priya@academia.com', password: 'teacher123' },
  },
  student: {
    label: 'Student',
    desc: 'Fees & attendance portal',
    icon: GraduationCap,
    color: 'text-green-400',
    bg: 'bg-green-500/10',
    border: 'border-green-500/20',
    gradient: 'from-green-600 to-teal-600',
    shadow: 'shadow-green-500/25',
    demo: { email: 'aarav@academia.com', password: 'student123' },
  },
};

type RoleKey = keyof typeof ROLE_CONFIG;

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { login } = useAuthStore();

  const rawRole = params.get('role') as RoleKey | null;
  const activeRole: RoleKey = rawRole && ROLE_CONFIG[rawRole] ? rawRole : 'owner';
  const config = ROLE_CONFIG[activeRole];
  const RoleIcon = config.icon;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axiosInstance.post<{ data: { token: string; user: AuthUser } }>(
        '/auth/login',
        { email, password }
      );
      const { token, user } = res.data.data;
      login(user, token);
      const routes = {
        OWNER: '/owner/dashboard',
        TEACHER: '/teacher/dashboard',
        STUDENT: '/student/dashboard',
      };
      toast.success(`Welcome back, ${user.name}!`);
      router.replace(routes[user.role]);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } }).response?.data?.message ||
        'Login failed. Please try again.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setEmail(config.demo.email);
    setPassword(config.demo.password);
  };

  return (
    <div className="min-h-screen bg-[#030308] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated bg orbs */}
      <motion.div
        className={`absolute top-[-100px] left-[-100px] w-[500px] h-[500px] rounded-full blur-3xl opacity-15 ${
          activeRole === 'owner' ? 'bg-violet-600' : activeRole === 'teacher' ? 'bg-blue-600' : 'bg-green-600'
        }`}
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 10, repeat: Infinity }}
      />
      <motion.div
        className={`absolute bottom-[-50px] right-[-100px] w-[400px] h-[400px] rounded-full blur-3xl opacity-10 ${
          activeRole === 'owner' ? 'bg-indigo-600' : activeRole === 'teacher' ? 'bg-cyan-600' : 'bg-teal-600'
        }`}
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 12, repeat: Infinity, delay: 2 }}
      />

      <div className="w-full max-w-md relative z-10">
        {/* Back */}
        <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
          <Link href="/landing" className="inline-flex items-center gap-2 text-white/40 hover:text-white/70 text-sm mb-8 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to home
          </Link>
        </motion.div>

        {/* Role Tabs */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="flex gap-2 mb-6 p-1 bg-white/5 rounded-2xl border border-white/8"
        >
          {(Object.keys(ROLE_CONFIG) as RoleKey[]).map((r) => {
            const c = ROLE_CONFIG[r];
            const Icon = c.icon;
            return (
              <Link
                key={r}
                href={`/login?role=${r}`}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  activeRole === r
                    ? `bg-gradient-to-r ${c.gradient} text-white shadow-lg`
                    : 'text-white/40 hover:text-white/70'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {c.label}
              </Link>
            );
          })}
        </motion.div>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col items-center gap-4 mb-6"
        >
          <motion.div
            key={activeRole}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${config.gradient} flex items-center justify-center shadow-2xl shadow-${activeRole}-500/30`}
          >
            <RoleIcon className="w-7 h-7 text-white" />
          </motion.div>
          <div className="text-center">
            <h1 className="text-2xl font-bold text-white">{config.label} Login</h1>
            <p className="text-white/40 text-sm mt-1">{config.desc}</p>
          </div>
        </motion.div>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="bg-white/3 border border-white/10 backdrop-blur-2xl rounded-3xl p-8 shadow-2xl"
        >
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-white/70 text-sm">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@academia.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="bg-white/5 border-white/10 text-white placeholder:text-white/25 focus:border-violet-500/50 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-white/70 text-sm">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  className="bg-white/5 border-white/10 text-white placeholder:text-white/25 focus:border-violet-500/50 rounded-xl pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
              <Button
                type="submit"
                disabled={loading}
                className={`w-full py-5 bg-gradient-to-r ${config.gradient} text-white font-semibold rounded-xl text-base shadow-lg ${config.shadow}`}
              >
                {loading ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Signing in...</>
                ) : (
                  `Sign in as ${config.label}`
                )}
              </Button>
            </motion.div>
          </form>

          {/* Demo credentials */}
          <div className={`mt-5 p-4 ${config.bg} border ${config.border} rounded-xl`}>
            <div className="flex items-center justify-between mb-2">
              <p className={`text-xs font-semibold ${config.color} uppercase tracking-wide`}>Demo Credentials</p>
              <button
                onClick={fillDemo}
                className={`text-xs ${config.color} hover:opacity-80 font-medium border ${config.border} px-2.5 py-1 rounded-lg transition-opacity`}
              >
                Auto-fill
              </button>
            </div>
            <p className="text-xs text-white/50">
              <span className="text-white/70">Email:</span> {config.demo.email}
            </p>
            <p className="text-xs text-white/50 mt-0.5">
              <span className="text-white/70">Password:</span> {config.demo.password}
            </p>
          </div>

          <p className="text-center text-white/30 text-sm mt-5">
            New institute?{' '}
            <Link href="/register" className="text-violet-400 hover:text-violet-300 transition-colors">
              Register here
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#030308] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
