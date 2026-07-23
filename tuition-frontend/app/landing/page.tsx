'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform, useInView, AnimatePresence } from 'framer-motion';
import {
  GraduationCap, Users, BookOpen, DollarSign, BarChart3, Calendar,
  ChevronDown, ArrowRight, CheckCircle, Star, Zap, Shield, Clock,
  TrendingUp, Award, Menu, X, LogIn, UserPlus, ChevronRight,
} from 'lucide-react';

/* ─── Types ─────────────────────────────────────────── */
const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'How it Works', href: '#how-it-works' },
  { label: 'Stats', href: '#stats' },
  { label: 'Testimonials', href: '#testimonials' },
];

const FEATURES = [
  { icon: BarChart3, title: 'Financial Dashboard', desc: 'Real-time tracking of fees collected, payroll, and net profit with beautiful charts.', color: 'from-green-500 to-emerald-600', bg: 'bg-green-500/10', text: 'text-green-400' },
  { icon: Users, title: 'Student Management', desc: 'Manage students, batches, and attendance all from one unified panel.', color: 'from-blue-500 to-indigo-600', bg: 'bg-blue-500/10', text: 'text-blue-400' },
  { icon: Clock, title: 'Auto Payroll', desc: 'Teacher salaries auto-calculated from logged lecture hours. Zero manual work.', color: 'from-amber-500 to-orange-600', bg: 'bg-amber-500/10', text: 'text-amber-400' },
  { icon: DollarSign, title: 'Fee Management', desc: 'Generate monthly, quarterly, or lump-sum dues with one click.', color: 'from-purple-500 to-violet-600', bg: 'bg-purple-500/10', text: 'text-purple-400' },
  { icon: Calendar, title: 'Leave Tracking', desc: 'Teachers apply for leaves; owners approve from a single dashboard.', color: 'from-rose-500 to-pink-600', bg: 'bg-rose-500/10', text: 'text-rose-400' },
  { icon: Star, title: 'Teacher Reviews', desc: 'Students rate teachers weekly, giving owners quality insights over time.', color: 'from-cyan-500 to-teal-600', bg: 'bg-cyan-500/10', text: 'text-cyan-400' },
];

const STEPS = [
  { step: '01', title: 'Owner Registers', desc: 'Create your institution account in minutes. Add your classes, subjects, and fee structure.' },
  { step: '02', title: 'Add Teachers & Students', desc: 'Invite teachers and enroll students into batches. Assign subjects and set hourly rates.' },
  { step: '03', title: 'Go Live', desc: 'Teachers log lectures and mark attendance. Fees and payroll auto-update in real time.' },
];

const STATS = [
  { value: '500+', label: 'Institutions', icon: Award },
  { value: '12k+', label: 'Students Tracked', icon: Users },
  { value: '₹2Cr+', label: 'Fees Managed', icon: DollarSign },
  { value: '99.9%', label: 'Uptime', icon: Zap },
];

const TESTIMONIALS = [
  { name: 'Ravi Mehta', role: 'Institute Owner, Pune', text: 'Academia transformed how I run my coaching center. I can see profit/loss for any month in seconds.', rating: 5 },
  { name: 'Priya Sharma', role: 'Senior Teacher, Delhi', text: 'Logging lectures and applying leaves is so easy now. The payroll comes out perfectly every month.', rating: 5 },
  { name: 'Aarav Singh', role: 'Student, Mumbai', text: 'I can see my attendance, fees due, and even rate my teachers. Very transparent system!', rating: 5 },
];

/* ─── Animated Counter ──────────────────────────────── */
function Counter({ value }: { value: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  return <span ref={ref}>{inView ? value : '0'}</span>;
}

/* ─── Floating Orb ──────────────────────────────────── */
function FloatingOrb({ className, delay = 0 }: { className: string; delay?: number }) {
  return (
    <motion.div
      className={`absolute rounded-full blur-3xl opacity-20 pointer-events-none ${className}`}
      animate={{ y: [0, -30, 0], x: [0, 15, 0], scale: [1, 1.1, 1] }}
      transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay }}
    />
  );
}

/* ─── Section Wrapper ───────────────────────────────── */
function FadeIn({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ─── Navbar ────────────────────────────────────────── */
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const loginRef = useRef<HTMLDivElement>(null);
  const registerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (loginRef.current && !loginRef.current.contains(e.target as Node)) setLoginOpen(false);
      if (registerRef.current && !registerRef.current.contains(e.target as Node)) setRegisterOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-black/80 backdrop-blur-2xl border-b border-white/10 shadow-2xl'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/landing" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/30 group-hover:shadow-violet-500/50 transition-shadow">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg text-white tracking-tight">Academia</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="px-4 py-2 text-sm text-white/70 hover:text-white rounded-lg hover:bg-white/5 transition-all duration-150 font-medium"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Right Side Actions */}
        <div className="hidden md:flex items-center gap-3">

          {/* Register with hover dropdown */}
          <div
            ref={registerRef}
            className="relative"
            onMouseEnter={() => setRegisterOpen(true)}
            onMouseLeave={() => setRegisterOpen(false)}
          >
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white/80 border border-white/20 rounded-xl hover:border-white/40 hover:bg-white/5 transition-all"
            >
              <UserPlus className="w-4 h-4" />
              Register
              <motion.span animate={{ rotate: registerOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                <ChevronDown className="w-3.5 h-3.5" />
              </motion.span>
            </motion.button>

            <AnimatePresence>
              {registerOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.95 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                  className="absolute right-0 top-full mt-2 w-60 bg-[#0f0f1a]/95 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
                >
                  <Link href="/register?role=owner"
                    className="flex items-center gap-3 px-4 py-3.5 hover:bg-violet-500/10 transition-colors group border-b border-white/5">
                    <div className="p-1.5 bg-violet-500/15 rounded-lg">
                      <Shield className="w-3.5 h-3.5 text-violet-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">Owner Register</p>
                      <p className="text-xs text-white/40">Start your institute</p>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-white/30 ml-auto group-hover:text-violet-400 transition-colors" />
                  </Link>
                  <Link href="/register?role=teacher"
                    className="flex items-center gap-3 px-4 py-3.5 hover:bg-blue-500/10 transition-colors group border-b border-white/5">
                    <div className="p-1.5 bg-blue-500/15 rounded-lg">
                      <BookOpen className="w-3.5 h-3.5 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">Teacher Register</p>
                      <p className="text-xs text-white/40">Join as a teacher</p>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-white/30 ml-auto group-hover:text-blue-400 transition-colors" />
                  </Link>
                  <Link href="/register?role=student"
                    className="flex items-center gap-3 px-4 py-3.5 hover:bg-green-500/10 transition-colors group">
                    <div className="p-1.5 bg-green-500/15 rounded-lg">
                      <GraduationCap className="w-3.5 h-3.5 text-green-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">Student Register</p>
                      <p className="text-xs text-white/40">Enroll in a batch</p>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-white/30 ml-auto group-hover:text-green-400 transition-colors" />
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Login with hover dropdown */}
          <div
            ref={loginRef}
            className="relative"
            onMouseEnter={() => setLoginOpen(true)}
            onMouseLeave={() => setLoginOpen(false)}
          >
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 rounded-xl shadow-lg shadow-violet-500/30 hover:shadow-violet-500/50 transition-all"
            >
              <LogIn className="w-4 h-4" />
              Login
              <motion.span
                animate={{ rotate: loginOpen ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </motion.span>
            </motion.button>

            {/* Dropdown */}
            <AnimatePresence>
              {loginOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.95 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                  className="absolute right-0 top-full mt-2 w-56 bg-[#0f0f1a]/95 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
                >
                  {/* Owner Login */}
                  <Link
                    href="/login?role=owner"
                    className="flex items-center gap-3 px-4 py-3.5 hover:bg-violet-500/10 transition-colors group border-b border-white/5"
                  >
                    <div className="p-1.5 bg-violet-500/15 rounded-lg">
                      <Shield className="w-3.5 h-3.5 text-violet-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">Owner Login</p>
                      <p className="text-xs text-white/40">Admin & management</p>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-white/30 ml-auto group-hover:text-violet-400 transition-colors" />
                  </Link>

                  {/* Teacher Login */}
                  <Link
                    href="/login?role=teacher"
                    className="flex items-center gap-3 px-4 py-3.5 hover:bg-blue-500/10 transition-colors group border-b border-white/5"
                  >
                    <div className="p-1.5 bg-blue-500/15 rounded-lg">
                      <BookOpen className="w-3.5 h-3.5 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">Teacher Login</p>
                      <p className="text-xs text-white/40">Lectures & attendance</p>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-white/30 ml-auto group-hover:text-blue-400 transition-colors" />
                  </Link>

                  {/* Student Login */}
                  <Link
                    href="/login?role=student"
                    className="flex items-center gap-3 px-4 py-3.5 hover:bg-green-500/10 transition-colors group"
                  >
                    <div className="p-1.5 bg-green-500/15 rounded-lg">
                      <GraduationCap className="w-3.5 h-3.5 text-green-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">Student Login</p>
                      <p className="text-xs text-white/40">Fees & attendance</p>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-white/30 ml-auto group-hover:text-green-400 transition-colors" />
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Mobile Toggle */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 text-white/70 hover:text-white"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="md:hidden overflow-hidden bg-black/90 backdrop-blur-2xl border-b border-white/10"
          >
            <div className="px-6 py-4 space-y-1">
              {NAV_LINKS.map(l => (
                <a key={l.label} href={l.href} onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 text-sm text-white/70 hover:text-white rounded-lg hover:bg-white/5">
                  {l.label}
                </a>
              ))}
              <div className="pt-3 border-t border-white/10 space-y-1.5">
                <p className="text-xs text-white/30 uppercase tracking-widest px-1 pt-1 mb-1">Register</p>
                <Link href="/register?role=owner" onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 px-3 py-2.5 text-sm text-white/80 border border-violet-500/30 bg-violet-500/10 rounded-xl">
                  <Shield className="w-4 h-4 text-violet-400" /> Owner Register
                </Link>
                <Link href="/register?role=teacher" onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 px-3 py-2.5 text-sm text-white/80 border border-blue-500/30 bg-blue-500/10 rounded-xl">
                  <BookOpen className="w-4 h-4 text-blue-400" /> Teacher Register
                </Link>
                <Link href="/register?role=student" onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 px-3 py-2.5 text-sm text-white/80 border border-green-500/30 bg-green-500/10 rounded-xl">
                  <GraduationCap className="w-4 h-4 text-green-400" /> Student Register
                </Link>
                <p className="text-xs text-white/30 uppercase tracking-widest px-1 pt-2 mb-1">Login</p>
                <Link href="/login?role=owner" onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-white bg-violet-600 rounded-xl">
                  <Shield className="w-4 h-4" /> Owner Login
                </Link>
                <Link href="/login?role=teacher" onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-xl">
                  <BookOpen className="w-4 h-4" /> Teacher Login
                </Link>
                <Link href="/login?role=student" onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-white bg-green-600 rounded-xl">
                  <GraduationCap className="w-4 h-4" /> Student Login
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}

/* ─── Particle Canvas ───────────────────────────────── */
function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles: { x: number; y: number; vx: number; vy: number; r: number; alpha: number }[] = [];
    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 2 + 0.5,
        alpha: Math.random() * 0.5 + 0.1,
      });
    }

    let frame: number;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(139, 92, 246, ${p.alpha})`;
        ctx.fill();
      });

      // Draw connections
      particles.forEach((a, i) => {
        particles.slice(i + 1).forEach(b => {
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 100) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(139, 92, 246, ${0.12 * (1 - d / 100)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        });
      });

      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />;
}

/* ─── Typewriter ────────────────────────────────────── */
function Typewriter({ words }: { words: string[] }) {
  const [idx, setIdx] = useState(0);
  const [text, setText] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = words[idx];
    const timeout = deleting
      ? setTimeout(() => {
          setText(t => t.slice(0, -1));
          if (text.length === 1) { setDeleting(false); setIdx(i => (i + 1) % words.length); }
        }, 50)
      : setTimeout(() => {
          setText(current.slice(0, text.length + 1));
          if (text === current) setTimeout(() => setDeleting(true), 1800);
        }, 80);
    return () => clearTimeout(timeout);
  }, [text, deleting, idx, words]);

  return (
    <span className="bg-gradient-to-r from-violet-400 via-indigo-400 to-cyan-400 bg-clip-text text-transparent">
      {text}
      <span className="animate-pulse">|</span>
    </span>
  );
}

/* ─── Main Page ─────────────────────────────────────── */
export default function LandingPage() {
  const { scrollYProgress } = useScroll();
  const progressWidth = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  return (
    <div className="min-h-screen bg-[#030308] text-white overflow-x-hidden">
      {/* Scroll Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 h-0.5 bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-500 z-[60]"
        style={{ width: progressWidth }}
      />

      <Navbar />

      {/* ── HERO ──────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
        <ParticleField />

        {/* Gradient blobs */}
        <FloatingOrb className="w-[600px] h-[600px] bg-violet-600 top-[-100px] left-[-100px]" delay={0} />
        <FloatingOrb className="w-[400px] h-[400px] bg-indigo-600 bottom-[-50px] right-[-100px]" delay={2} />
        <FloatingOrb className="w-[300px] h-[300px] bg-cyan-600 top-[30%] right-[20%]" delay={4} />

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 bg-violet-500/10 border border-violet-500/30 rounded-full text-violet-300 text-sm font-medium mb-8"
          >
            <Zap className="w-3.5 h-3.5 fill-violet-400 text-violet-400" />
            The Smart Tuition ERP — Built for India
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="text-5xl sm:text-7xl font-extrabold leading-tight tracking-tight mb-6"
          >
            Manage Your
            <br />
            <Typewriter words={['Classes', 'Teachers', 'Payments', 'Institute']} />
            <br />
            <span className="text-white/90">Effortlessly</span>
          </motion.h1>

          {/* Sub */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5 }}
            className="text-lg sm:text-xl text-white/50 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Academia is an all-in-one ERP for tuition institutes — fee management, auto-payroll,
            attendance tracking, and deep analytics. All decoupled, all real-time.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="flex flex-wrap gap-4 justify-center"
          >
            <Link href="/register">
              <motion.button
                whileHover={{ scale: 1.04, boxShadow: '0 0 40px rgba(139,92,246,0.5)' }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2.5 px-8 py-4 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold rounded-2xl shadow-lg shadow-violet-500/30 text-base"
              >
                Get Started Free
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </Link>
            <a href="#features">
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2.5 px-8 py-4 text-white font-semibold rounded-2xl border border-white/15 hover:border-white/30 hover:bg-white/5 transition-all text-base"
              >
                See Features
                <ChevronDown className="w-4 h-4" />
              </motion.button>
            </a>
          </motion.div>

          {/* Social proof */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="mt-14 flex flex-wrap items-center justify-center gap-6 text-sm text-white/40"
          >
            {['No credit card required', '5-minute setup', 'Used by 500+ institutes'].map((item) => (
              <span key={item} className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-400" />
                {item}
              </span>
            ))}
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <p className="text-xs text-white/30 tracking-widest uppercase">Scroll</p>
          <ChevronDown className="w-4 h-4 text-white/30" />
        </motion.div>
      </section>

      {/* ── FEATURES ─────────────────────────────────── */}
      <section id="features" className="py-28 px-6 relative">
        <div className="max-w-7xl mx-auto">
          <FadeIn className="text-center mb-16">
            <span className="text-violet-400 text-sm font-semibold tracking-widest uppercase">Features</span>
            <h2 className="text-4xl sm:text-5xl font-bold mt-3 mb-4">Everything You Need</h2>
            <p className="text-white/40 text-lg max-w-xl mx-auto">
              From enrollment to payroll — Academia handles the full lifecycle of your institute.
            </p>
          </FadeIn>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <FadeIn key={f.title} delay={i * 0.08}>
                <motion.div
                  whileHover={{ y: -6, scale: 1.02 }}
                  className="group relative p-6 rounded-2xl border border-white/8 bg-white/3 hover:border-white/15 hover:bg-white/5 transition-all duration-300 cursor-default overflow-hidden"
                >
                  {/* Gradient bg on hover */}
                  <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-br ${f.color} rounded-2xl`} style={{ opacity: 0.04 }} />

                  <div className={`inline-flex p-3 rounded-xl ${f.bg} mb-4`}>
                    <f.icon className={`w-6 h-6 ${f.text}`} />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                  <p className="text-white/45 text-sm leading-relaxed">{f.desc}</p>
                </motion.div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ─────────────────────────────── */}
      <section id="how-it-works" className="py-24 px-6 relative overflow-hidden">
        {/* bg line */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-violet-500/20 to-transparent" />
        </div>

        <div className="max-w-5xl mx-auto">
          <FadeIn className="text-center mb-16">
            <span className="text-violet-400 text-sm font-semibold tracking-widest uppercase">Process</span>
            <h2 className="text-4xl sm:text-5xl font-bold mt-3 mb-4">How It Works</h2>
            <p className="text-white/40 text-lg max-w-xl mx-auto">Up and running in minutes.</p>
          </FadeIn>

          <div className="space-y-12">
            {STEPS.map((s, i) => (
              <FadeIn key={s.step} delay={i * 0.15}>
                <div className={`flex items-start gap-8 ${i % 2 === 1 ? 'flex-row-reverse text-right' : ''}`}>
                  <motion.div
                    whileHover={{ scale: 1.08 }}
                    className="flex-shrink-0 w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-600/20 to-indigo-600/20 border border-violet-500/20 flex items-center justify-center"
                  >
                    <span className="text-2xl font-black text-violet-400">{s.step}</span>
                  </motion.div>
                  <div className="flex-1 pt-3">
                    <h3 className="text-2xl font-bold mb-2">{s.title}</h3>
                    <p className="text-white/45 text-base leading-relaxed max-w-md">{s.desc}</p>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── STATS ─────────────────────────────────────── */}
      <section id="stats" className="py-24 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-violet-900/20 via-indigo-900/20 to-cyan-900/20 pointer-events-none" />

        <div className="max-w-5xl mx-auto">
          <FadeIn className="text-center mb-16">
            <span className="text-violet-400 text-sm font-semibold tracking-widest uppercase">Impact</span>
            <h2 className="text-4xl sm:text-5xl font-bold mt-3">Numbers That Speak</h2>
          </FadeIn>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {STATS.map((s, i) => (
              <FadeIn key={s.label} delay={i * 0.1}>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="text-center p-8 rounded-2xl bg-white/3 border border-white/8"
                >
                  <div className="inline-flex p-3 bg-violet-500/10 rounded-xl mb-4">
                    <s.icon className="w-6 h-6 text-violet-400" />
                  </div>
                  <p className="text-4xl font-black text-white mb-1">
                    <Counter value={s.value} />
                  </p>
                  <p className="text-white/40 text-sm">{s.label}</p>
                </motion.div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ─────────────────────────────── */}
      <section id="testimonials" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <FadeIn className="text-center mb-16">
            <span className="text-violet-400 text-sm font-semibold tracking-widest uppercase">Testimonials</span>
            <h2 className="text-4xl sm:text-5xl font-bold mt-3 mb-4">Loved by Educators</h2>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <FadeIn key={t.name} delay={i * 0.12}>
                <motion.div
                  whileHover={{ y: -5 }}
                  className="p-6 rounded-2xl bg-white/3 border border-white/8 hover:border-violet-500/20 transition-all"
                >
                  <div className="flex gap-1 mb-4">
                    {[...Array(t.rating)].map((_, j) => (
                      <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-white/70 text-sm leading-relaxed mb-5">"{t.text}"</p>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-sm font-bold">
                      {t.name[0]}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{t.name}</p>
                      <p className="text-xs text-white/40">{t.role}</p>
                    </div>
                  </div>
                </motion.div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────── */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <FadeIn>
            <motion.div
              className="relative rounded-3xl overflow-hidden p-12 text-center"
              whileHover={{ scale: 1.01 }}
            >
              {/* Animated BG */}
              <div className="absolute inset-0 bg-gradient-to-br from-violet-900/60 via-indigo-900/60 to-cyan-900/40 border border-violet-500/20 rounded-3xl" />
              <FloatingOrb className="w-72 h-72 bg-violet-600 -top-20 -left-20" />
              <FloatingOrb className="w-60 h-60 bg-indigo-600 -bottom-10 -right-10" delay={2} />

              <div className="relative z-10">
                <h2 className="text-4xl sm:text-5xl font-extrabold mb-4">
                  Ready to Modernize<br />Your Institute?
                </h2>
                <p className="text-white/50 text-lg mb-8 max-w-lg mx-auto">
                  Join hundreds of institutes already using Academia. Free setup, no hidden fees.
                </p>
                <div className="flex flex-wrap gap-4 justify-center">
                  <Link href="/register">
                    <motion.button
                      whileHover={{ scale: 1.05, boxShadow: '0 0 50px rgba(139,92,246,0.6)' }}
                      whileTap={{ scale: 0.97 }}
                      className="flex items-center gap-2.5 px-8 py-4 bg-white text-violet-900 font-bold rounded-2xl text-base"
                    >
                      Register Your Institute
                      <ArrowRight className="w-4 h-4" />
                    </motion.button>
                  </Link>
                  <Link href="/login">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.97 }}
                      className="flex items-center gap-2.5 px-8 py-4 text-white font-semibold rounded-2xl border border-white/20 hover:bg-white/10 transition-all text-base"
                    >
                      <LogIn className="w-4 h-4" />
                      Sign In
                    </motion.button>
                  </Link>
                </div>
              </div>
            </motion.div>
          </FadeIn>
        </div>
      </section>

      {/* ── FOOTER ────────────────────────────────────── */}
      <footer className="border-t border-white/8 py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                <GraduationCap className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-white">Academia</span>
            </div>
            <p className="text-white/30 text-sm">© 2026 Academia ERP. All rights reserved.</p>
            <div className="flex items-center gap-6 text-sm text-white/40">
              <a href="#features" className="hover:text-white transition-colors">Features</a>
              <Link href="/login" className="hover:text-white transition-colors">Login</Link>
              <Link href="/register" className="hover:text-white transition-colors">Register</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
