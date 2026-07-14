"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to register.");
        setLoading(false);
        return;
      }

      // Automatically redirect to login after successful registration
      router.push("/login");
    } catch (err) {
      console.error("Registration error:", err);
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
            Start Your Journey<br />with AcademiaTrack
          </h2>
          <p style={{ color: '#6db990', fontSize: '0.95rem', lineHeight: 1.7, marginBottom: '2.5rem' }}>
            Set up your institution as an Owner and get ready to manage everything in one place.
          </p>
        </div>
      </div>

      {/* Right — Form */}
      <div style={S.right}>
        <div style={{ width: '100%', maxWidth: 400 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '2rem' }}>
            <div style={{ width: 38, height: 38, background: '#1a6e47', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: '1.1rem' }}>A</div>
            <span style={{ fontWeight: 700, fontSize: '1.1rem', color: '#141410' }}>AcademiaTrack</span>
          </div>

          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#141410', marginBottom: '0.25rem', letterSpacing: '-0.02em' }}>Register Institution</h1>
          <p style={{ color: '#787860', fontSize: '0.875rem', marginBottom: '1.75rem' }}>Create a new Owner account.</p>

          {error && (
            <div style={{ background: '#fdf1f0', border: '1px solid rgba(192,57,43,0.25)', borderRadius: 10, padding: '0.75rem 1rem', marginBottom: '1.25rem', color: '#c0392b', fontSize: '0.875rem', display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <span style={{ flexShrink: 0 }}>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleRegister}>
            <label style={S.label}>Full Name</label>
            <input
              style={S.input}
              type="text" required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. John Doe"
              onFocus={(e) => { e.target.style.borderColor = '#1a6e47'; e.target.style.boxShadow = '0 0 0 3px rgba(26,110,71,0.15)'; }}
              onBlur={(e) => { e.target.style.borderColor = '#ddd6c8'; e.target.style.boxShadow = 'none'; }}
            />

            <label style={S.label}>Email address</label>
            <input
              style={S.input}
              type="email" required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              onFocus={(e) => { e.target.style.borderColor = '#1a6e47'; e.target.style.boxShadow = '0 0 0 3px rgba(26,110,71,0.15)'; }}
              onBlur={(e) => { e.target.style.borderColor = '#ddd6c8'; e.target.style.boxShadow = 'none'; }}
            />

            <label style={S.label}>Password</label>
            <input
              style={S.input}
              type="password" required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              onFocus={(e) => { e.target.style.borderColor = '#1a6e47'; e.target.style.boxShadow = '0 0 0 3px rgba(26,110,71,0.15)'; }}
              onBlur={(e) => { e.target.style.borderColor = '#ddd6c8'; e.target.style.boxShadow = 'none'; }}
            />

            <button
              type="submit"
              disabled={loading}
              style={{ ...S.btn, background: loading ? '#3d9e6e' : '#1a6e47', opacity: loading ? 0.85 : 1 }}
            >
              {loading ? 'Registering…' : 'Create Account'}
            </button>
          </form>

          <p style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.875rem', color: '#787860' }}>
            Already have an account? <Link href="/login" style={{ color: '#1a6e47', fontWeight: 600 }}>Sign in</Link>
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
