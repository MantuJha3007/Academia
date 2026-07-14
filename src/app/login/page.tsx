"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const roleParam = searchParams.get("role");

  // Determine display text based on URL
  const roleDisplay = roleParam === "owner" ? " as Owner" 
                    : roleParam === "teacher" ? " as Teacher" 
                    : roleParam === "student" ? " as Student" 
                    : "";

  const [email, setEmail] = useState(roleParam ? `${roleParam}@example.com` : "");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [useOtp, setUseOtp] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Build the form body for NextAuth v5 Credentials provider
      const body = new URLSearchParams();
      body.append("email", email);
      if (useOtp) {
        body.append("otp", otp);
        body.append("providerId", "otp");
      } else {
        body.append("password", password);
        body.append("providerId", "credentials");
      }
      body.append("csrfToken", await getCsrfToken());
      body.append("callbackUrl", "/");
      body.append("redirect", "false");
      body.append("json", "true");

      const providerId = useOtp ? "otp" : "credentials";
      const res = await fetch(`/api/auth/callback/${providerId}`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok || data?.error) {
        setError("Invalid credentials. Please check your email and password.");
        setLoading(false);
        return;
      }

      // Success — check where to redirect based on session
      const sessionRes = await fetch("/api/auth/session");
      const session = await sessionRes.json();

      if (session?.user?.role === "OWNER") {
        router.push("/owner");
      } else if (session?.user?.role === "TEACHER") {
        router.push("/teacher");
      } else if (session?.user?.role === "STUDENT") {
        router.push("/student");
      } else {
        router.push("/");
      }
      router.refresh();
    } catch (err) {
      console.error("Login error:", err);
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  const S = {
    page: { minHeight: '100vh', display: 'flex', fontFamily: 'var(--font-geist-sans), Inter, system-ui, sans-serif' } as React.CSSProperties,
    left: { flex: '0 0 45%', background: 'linear-gradient(160deg, #0b301e 0%, #10442b 100%)', display: 'flex', flexDirection: 'column' as const, alignItems: 'center', justifyContent: 'center', padding: '3rem', position: 'relative' as const, overflow: 'hidden' },
    dots: { position: 'absolute' as const, inset: 0, backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.07) 1px, transparent 0)', backgroundSize: '22px 22px', pointerEvents: 'none' as const },
    right: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8f7f4', padding: '2rem' },
    label: { display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#3a3a28', marginBottom: '0.4rem', letterSpacing: '0.04em', textTransform: 'uppercase' as const },
    input: { width: '100%', padding: '0.7rem 1rem', border: '1.5px solid #ddd6c8', borderRadius: 10, background: '#fff', fontSize: '0.9rem', color: '#141410', outline: 'none', transition: 'border-color 0.15s, box-shadow 0.15s', fontFamily: 'inherit', display: 'block', marginBottom: '1rem' },
    btn: { width: '100%', padding: '0.8rem', background: '#1a6e47', color: '#fff', border: 'none', borderRadius: 10, fontSize: '0.95rem', fontWeight: 700, cursor: 'pointer', transition: 'background 0.15s', marginTop: '0.25rem', fontFamily: 'inherit' },
  };

  return (
    <div style={S.page}>
      {/* Left — Chalkboard panel */}
      <div style={S.left} className="hidden-mobile">
        <div style={S.dots} />
        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', maxWidth: 360 }}>
          <div style={{ width: 64, height: 64, background: '#d69c47', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: 900, color: '#0b301e', margin: '0 auto 2rem' }}>A</div>
          <h2 style={{ color: '#f8f7f4', fontSize: '2rem', fontWeight: 800, lineHeight: 1.2, marginBottom: '1rem' }}>
            Welcome to<br />AcademiaTrack
          </h2>
          <p style={{ color: '#6db990', fontSize: '0.95rem', lineHeight: 1.7, marginBottom: '2.5rem' }}>
            Your all-in-one platform for managing students, teachers, attendance, and fees — seamlessly.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '0.75rem' }}>
            {[['📚', 'Students'], ['🎓', 'Teachers'], ['💰', 'Fees']].map(([icon, lbl]) => (
              <div key={lbl} style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 12, padding: '1rem 0.5rem' }}>
                <div style={{ fontSize: '1.5rem', marginBottom: 4 }}>{icon}</div>
                <div style={{ color: '#a3d3b6', fontSize: '0.75rem', fontWeight: 600 }}>{lbl}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right — Form */}
      <div style={S.right}>
        <div style={{ width: '100%', maxWidth: 400 }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '2rem' }}>
            <div style={{ width: 38, height: 38, background: '#1a6e47', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: '1.1rem' }}>A</div>
            <span style={{ fontWeight: 700, fontSize: '1.1rem', color: '#141410' }}>AcademiaTrack</span>
          </div>

          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#141410', marginBottom: '0.25rem', letterSpacing: '-0.02em', textTransform: 'capitalize' }}>Sign in{roleDisplay}</h1>
          <p style={{ color: '#787860', fontSize: '0.875rem', marginBottom: '1.75rem' }}>Enter your credentials to continue.</p>

          {error && (
            <div style={{ background: '#fdf1f0', border: '1px solid rgba(192,57,43,0.25)', borderRadius: 10, padding: '0.75rem 1rem', marginBottom: '1.25rem', color: '#c0392b', fontSize: '0.875rem', display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <span style={{ flexShrink: 0 }}>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin}>
            <label style={S.label}>Email address</label>
            <input
              style={S.input}
              type="email" required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              onFocus={(e) => { e.target.style.borderColor = '#1a6e47'; e.target.style.boxShadow = '0 0 0 3px rgba(26,110,71,0.15)'; }}
              onBlur={(e) => { e.target.style.borderColor = '#ddd6c8'; e.target.style.boxShadow = 'none'; }}
            />

            {useOtp ? (
              <>
                <label style={S.label}>One-time password (OTP)</label>
                <input
                  style={S.input}
                  type="text" inputMode="numeric" required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="123456"
                  onFocus={(e) => { e.target.style.borderColor = '#1a6e47'; e.target.style.boxShadow = '0 0 0 3px rgba(26,110,71,0.15)'; }}
                  onBlur={(e) => { e.target.style.borderColor = '#ddd6c8'; e.target.style.boxShadow = 'none'; }}
                />
                <p style={{ color: '#787860', fontSize: '0.78rem', marginTop: '-0.75rem', marginBottom: '1rem' }}>Check your email for the OTP code. (Dev OTP: 123456)</p>
              </>
            ) : (
              <>
                <label style={S.label}>Password</label>
                <input
                  style={S.input}
                  type="password" required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  onFocus={(e) => { e.target.style.borderColor = '#1a6e47'; e.target.style.boxShadow = '0 0 0 3px rgba(26,110,71,0.15)'; }}
                  onBlur={(e) => { e.target.style.borderColor = '#ddd6c8'; e.target.style.boxShadow = 'none'; }}
                />
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{ ...S.btn, background: loading ? '#3d9e6e' : '#1a6e47', opacity: loading ? 0.85 : 1 }}
            >
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <div style={{ marginTop: '1.25rem', textAlign: 'center' }}>
            <button
              type="button"
              onClick={() => { setUseOtp(!useOtp); setError(''); }}
              style={{ background: 'none', border: 'none', color: '#1a6e47', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}
            >
              {useOtp ? '← Use password instead' : 'Use OTP instead →'}
            </button>
          </div>

          <p style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.75rem', color: '#a0a080' }}>
            © {new Date().getFullYear()} AcademiaTrack
          </p>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .hidden-mobile { display: none !important; }
        }
      `}</style>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading...</div>}>
      <LoginContent />
    </Suspense>
  );
}

async function getCsrfToken(): Promise<string> {
  const res = await fetch("/api/auth/csrf");
  const data = await res.json();
  return data.csrfToken || "";
}
