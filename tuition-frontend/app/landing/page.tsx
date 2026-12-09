'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform, useInView, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  GraduationCap, Users, DollarSign, BarChart3, Calendar,
  ChevronDown, ArrowRight, CheckCircle, Star, Zap, Clock,
  Award, Menu, X, LogIn, UserPlus,
} from 'lucide-react';

const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'How it Works', href: '#how-it-works' },
  { label: 'Stats', href: '#stats' },
  { label: 'Testimonials', href: '#testimonials' },
];

const FEATURES = [
  { icon: BarChart3, title: 'Financial Dashboard', desc: 'Real-time tracking of fees collected, payroll, and net profit with beautiful charts.', bg: 'bg-green-500/10', text: 'text-green-500' },
  { icon: Users, title: 'Invite-Code Enrollment', desc: 'Generate unique batch invite codes and approve teachers or students from your dashboard.', bg: 'bg-blue-500/10', text: 'text-blue-500' },
  { icon: Clock, title: 'Auto Payroll', desc: 'Teacher salaries auto-calculated from logged lecture hours across each organization.', bg: 'bg-amber-500/10', text: 'text-amber-500' },
  { icon: DollarSign, title: 'Fee Management', desc: 'Generate monthly, quarterly, or lump-sum dues with one click.', bg: 'bg-purple-500/10', text: 'text-purple-500' },
  { icon: Calendar, title: 'Leave Tracking', desc: 'Teachers apply for leaves; institute owners approve from a single dashboard.', bg: 'bg-red-500/10', text: 'text-red-500' },
  { icon: Star, title: 'Teacher Reviews', desc: 'Students rate teachers weekly, giving owners quality insights over time.', bg: 'bg-emerald-500/10', text: 'text-emerald-500' },
];

const STEPS = [
  { step: '01', title: 'Sign Up Once', desc: 'Create your Academia account with email OTP verification or Google Login — no rigid roles locked forever.' },
  { step: '02', title: 'Create Institute or Join Batch', desc: 'Start your own coaching organization with unique batch invite codes, or join existing batches as a teacher or student.' },
  { step: '03', title: 'Approve & Go Live', desc: 'Owners approve join requests in one click. Lectures, attendance, fees, and payroll update in real time.' },
];

const STATS = [
  { value: '500+', label: 'Institutions', icon: Award, bg: 'bg-purple-500/10', text: 'text-purple-500' },
  { value: '12k+', label: 'Students Tracked', icon: Users, bg: 'bg-blue-500/10', text: 'text-blue-500' },
  { value: '₹2Cr+', label: 'Fees Managed', icon: DollarSign, bg: 'bg-green-500/10', text: 'text-green-500' },
  { value: '99.9%', label: 'Uptime', icon: Zap, bg: 'bg-amber-500/10', text: 'text-amber-500' },
];

const TESTIMONIALS = [
  { name: 'Ravi Mehta', role: 'Institute Owner, Pune', text: 'Academia transformed how I run my coaching center. I can see profit/loss for any month in seconds.', rating: 5 },
  { name: 'Priya Sharma', role: 'Senior Teacher, Delhi', text: 'Logging lectures and applying leaves is so easy now. The payroll comes out perfectly every month.', rating: 5 },
  { name: 'Aarav Singh', role: 'Student, Mumbai', text: 'I can see my attendance, fees due, and even rate my teachers. Very transparent system!', rating: 5 },
];

function Counter({ value }: { value: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  return <span ref={ref}>{inView ? value : '0'}</span>;
}

function FadeIn({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-card/90 backdrop-blur-md border-b border-border shadow-sm'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/landing" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center flex-shrink-0">
            <GraduationCap className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-bold text-lg text-foreground tracking-tight">Academia</span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted transition-colors font-medium"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <Link href="/register">
            <Button variant="outline" className="rounded-xl gap-2">
              <UserPlus className="w-4 h-4" />
              Register
            </Button>
          </Link>

          <Link href="/login">
            <Button className="rounded-xl gap-2 font-semibold">
              <LogIn className="w-4 h-4" />
              Login
            </Button>
          </Link>
        </div>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 text-muted-foreground hover:text-foreground"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="md:hidden overflow-hidden bg-card border-b border-border"
          >
            <div className="px-6 py-4 space-y-2">
              {NAV_LINKS.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 text-sm text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted"
                >
                  {l.label}
                </a>
              ))}
              <div className="pt-3 border-t border-border flex flex-col gap-2">
                <Link href="/register" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" className="w-full rounded-xl gap-2">
                    <UserPlus className="w-4 h-4" /> Create Account
                  </Button>
                </Link>
                <Link href="/login" onClick={() => setMobileOpen(false)}>
                  <Button className="w-full rounded-xl gap-2 font-medium">
                    <LogIn className="w-4 h-4" /> Sign In
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}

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
    for (let i = 0; i < 65; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.8 + 0.5,
        alpha: Math.random() * 0.25 + 0.08,
      });
    }

    let frame: number;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
        ctx.fill();
      });

      particles.forEach((a, i) => {
        particles.slice(i + 1).forEach((b) => {
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 100) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(255, 255, 255, ${0.06 * (1 - d / 100)})`;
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

function Typewriter({ words }: { words: string[] }) {
  const [idx, setIdx] = useState(0);
  const [text, setText] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = words[idx];
    const timeout = deleting
      ? setTimeout(() => {
          setText((t) => t.slice(0, -1));
          if (text.length === 1) {
            setDeleting(false);
            setIdx((i) => (i + 1) % words.length);
          }
        }, 50)
      : setTimeout(() => {
          setText(current.slice(0, text.length + 1));
          if (text === current) setTimeout(() => setDeleting(true), 1800);
        }, 80);
    return () => clearTimeout(timeout);
  }, [text, deleting, idx, words]);

  return (
    <span className="text-blue-400">
      {text}
      <span className="animate-pulse text-muted-foreground">|</span>
    </span>
  );
}

export default function LandingPage() {
  const { scrollYProgress } = useScroll();
  const progressWidth = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <motion.div
        className="fixed top-0 left-0 h-0.5 bg-primary z-[60]"
        style={{ width: progressWidth }}
      />

      <Navbar />

      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16 border-b border-border">
        <ParticleField />

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 bg-card border border-border rounded-full text-muted-foreground text-sm font-medium mb-8"
          >
            <Zap className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            The Multi-Tenant Tuition ERP — Built for India
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="text-5xl sm:text-7xl font-extrabold leading-tight tracking-tight mb-6"
          >
            Manage Your
            <br />
            <Typewriter words={['Classes', 'Teachers', 'Payments', 'Institute']} />
            <br />
            <span className="text-foreground">Effortlessly</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Academia is an all-in-one ERP for tuition institutes — create your own organization,
            invite teachers &amp; students with secure codes, and track attendance, fees, and payroll in real time.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="flex flex-wrap gap-4 justify-center"
          >
            <Link href="/register">
              <Button size="lg" className="h-12 px-8 rounded-xl font-semibold text-base gap-2.5">
                Get Started Free
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="h-12 px-8 rounded-xl font-semibold text-base gap-2.5">
                <LogIn className="w-4 h-4" />
                Sign In
              </Button>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.75 }}
            className="mt-14 flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground"
          >
            {['Google & Email OTP Auth', 'Invite-Code Approvals', 'Run Multiple Orgs & Roles'].map((item) => (
              <span key={item} className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                {item}
              </span>
            ))}
          </motion.div>
        </div>

        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <p className="text-xs text-muted-foreground/70 tracking-widest uppercase">Scroll</p>
          <ChevronDown className="w-4 h-4 text-muted-foreground/70" />
        </motion.div>
      </section>

      <section id="features" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <FadeIn className="text-center mb-16">
            <span className="text-blue-500 text-sm font-semibold tracking-widest uppercase">Features</span>
            <h2 className="text-4xl sm:text-5xl font-bold mt-3 mb-4">Everything You Need</h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              From invite-code enrollment to automated payroll — Academia handles the full lifecycle of your institute.
            </p>
          </FadeIn>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <FadeIn key={f.title} delay={i * 0.06}>
                <Card className="h-full hover:border-foreground/20 transition-all">
                  <CardContent className="p-6">
                    <div className={`inline-flex p-3 rounded-xl ${f.bg} mb-4`}>
                      <f.icon className={`w-6 h-6 ${f.text}`} />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
                  </CardContent>
                </Card>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="py-24 px-6 relative overflow-hidden border-t border-border">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-border to-transparent" />
        </div>

        <div className="max-w-5xl mx-auto">
          <FadeIn className="text-center mb-16">
            <span className="text-blue-500 text-sm font-semibold tracking-widest uppercase">Process</span>
            <h2 className="text-4xl sm:text-5xl font-bold mt-3 mb-4">How It Works</h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">Up and running in minutes.</p>
          </FadeIn>

          <div className="space-y-12">
            {STEPS.map((s, i) => (
              <FadeIn key={s.step} delay={i * 0.12}>
                <div className={`flex items-start gap-8 ${i % 2 === 1 ? 'flex-row-reverse text-right' : ''}`}>
                  <div className="flex-shrink-0 w-20 h-20 rounded-xl bg-card border border-border flex items-center justify-center shadow-sm">
                    <span className="text-2xl font-black text-foreground">{s.step}</span>
                  </div>
                  <div className="flex-1 pt-2">
                    <h3 className="text-2xl font-bold mb-2">{s.title}</h3>
                    <p className={`text-muted-foreground text-base leading-relaxed max-w-md ${i % 2 === 1 ? 'ml-auto' : ''}`}>
                      {s.desc}
                    </p>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <section id="stats" className="py-24 px-6 bg-muted/20 border-y border-border">
        <div className="max-w-5xl mx-auto">
          <FadeIn className="text-center mb-16">
            <span className="text-blue-500 text-sm font-semibold tracking-widest uppercase">Impact</span>
            <h2 className="text-4xl sm:text-5xl font-bold mt-3">Numbers That Speak</h2>
          </FadeIn>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {STATS.map((s, i) => (
              <FadeIn key={s.label} delay={i * 0.08}>
                <Card className="text-center hover:border-foreground/20 transition-all">
                  <CardContent className="p-8">
                    <div className={`inline-flex p-3 ${s.bg} rounded-xl mb-4`}>
                      <s.icon className={`w-6 h-6 ${s.text}`} />
                    </div>
                    <p className="text-4xl font-black text-foreground mb-1">
                      <Counter value={s.value} />
                    </p>
                    <p className="text-muted-foreground text-sm">{s.label}</p>
                  </CardContent>
                </Card>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <section id="testimonials" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <FadeIn className="text-center mb-16">
            <span className="text-blue-500 text-sm font-semibold tracking-widest uppercase">Testimonials</span>
            <h2 className="text-4xl sm:text-5xl font-bold mt-3 mb-4">Loved by Educators</h2>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <FadeIn key={t.name} delay={i * 0.1}>
                <Card className="h-full hover:border-foreground/20 transition-all">
                  <CardContent className="p-6">
                    <div className="flex gap-1 mb-4">
                      {[...Array(t.rating)].map((_, j) => (
                        <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-foreground/85 text-sm leading-relaxed mb-5">&ldquo;{t.text}&rdquo;</p>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                        {t.name[0]}
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{t.name}</p>
                        <p className="text-xs text-muted-foreground">{t.role}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <FadeIn>
            <Card className="rounded-2xl">
              <CardContent className="p-10 sm:p-12 text-center">
                <h2 className="text-4xl sm:text-5xl font-extrabold mb-4">
                  Ready to Modernize<br />Your Institute?
                </h2>
                <p className="text-muted-foreground text-lg mb-8 max-w-lg mx-auto">
                  Start an organization or join a batch with an invite code in seconds.
                </p>
                <div className="flex flex-wrap gap-4 justify-center">
                  <Link href="/register">
                    <Button size="lg" className="h-12 px-8 rounded-xl font-bold text-base gap-2.5">
                      Create Free Account
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                  <Link href="/login">
                    <Button size="lg" variant="outline" className="h-12 px-8 rounded-xl font-semibold text-base gap-2.5">
                      <LogIn className="w-4 h-4" />
                      Sign In
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </FadeIn>
        </div>
      </section>

      <footer className="border-t border-border py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center">
                <GraduationCap className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-bold text-foreground">Academia</span>
            </div>
            <p className="text-muted-foreground text-sm">© 2026 Academia ERP. All rights reserved.</p>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <a href="#features" className="hover:text-foreground transition-colors">Features</a>
              <Link href="/login" className="hover:text-foreground transition-colors">Login</Link>
              <Link href="/register" className="hover:text-foreground transition-colors">Register</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
