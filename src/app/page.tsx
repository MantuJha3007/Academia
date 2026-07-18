import Link from 'next/link';

export default function Home() {
  const features = [
    {
      icon: "👥",
      title: "Student Roster",
      desc: "Keep all student info organized. Access contact details, parent info, and academic progress in seconds.",
      color: "#edf6f0",
      accent: "#1a6e47",
    },
    {
      icon: "✅",
      title: "Daily Attendance",
      desc: "Mark attendance with a single click. Auto-generate reports and notify parents about absences.",
      color: "#f0faf4",
      accent: "#27ae60",
    },
    {
      icon: "💰",
      title: "Fee Management",
      desc: "Never miss a payment. Track dues, collect fees, and send automated reminders to parents.",
      color: "#fef9ec",
      accent: "#d69c47",
    },
  ];

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8f7f4', fontFamily: 'var(--font-geist-sans), Inter, system-ui, sans-serif' }}>

      {/* NAV */}
      <style>{`
        .nav-dropdown { position: relative; display: inline-block; padding-bottom: 0.5rem; margin-bottom: -0.5rem; }
        .nav-dropdown-content { display: none; position: absolute; right: 0; top: 100%; background-color: #f8f7f4; min-width: 200px; box-shadow: 0 10px 25px rgba(0,0,0,0.2); z-index: 50; border-radius: 8px; overflow: hidden; }
        .nav-dropdown-content a { color: #141410; padding: 0.875rem 1rem; text-decoration: none; display: flex; align-items: center; gap: 8px; font-size: 0.9rem; font-weight: 600; border-bottom: 1px solid #ede9df; transition: background 0.15s; }
        .nav-dropdown-content a:last-child { border-bottom: none; }
        .nav-dropdown-content a:hover { background-color: #e5e3d8; }
        .nav-dropdown:hover .nav-dropdown-content { display: block; }
      `}</style>
      <nav style={{ backgroundColor: '#0b301e', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 1.5rem', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, background: '#d69c47', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 18, color: '#0b301e', flexShrink: 0 }}>
              A
            </div>
            <span style={{ color: '#f8f7f4', fontWeight: 700, fontSize: '1.1rem', letterSpacing: '-0.02em' }}>AcademiaTrack</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Link href="/register" style={{ color: '#f8f7f4', fontWeight: 600, fontSize: '0.875rem', textDecoration: 'none', padding: '0.5rem' }}>
              Register (Owner)
            </Link>
            <div className="nav-dropdown">
              <button style={{ background: '#d69c47', color: '#0b301e', fontWeight: 700, padding: '0.5rem 1.25rem', borderRadius: 8, fontSize: '0.875rem', border: 'none', cursor: 'pointer' }}>
                Login ▾
              </button>
              <div className="nav-dropdown-content">
                <Link href="/login?role=owner">🏢 Owner</Link>
                <Link href="/login?role=teacher">🎓 Teacher</Link>
                <Link href="/login?role=student">📚 Student</Link>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section style={{ background: 'linear-gradient(135deg, #0b301e 0%, #10442b 50%, #155938 100%)', padding: '6rem 1.5rem 5rem', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        {/* Decorative dots */}
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.07) 1px, transparent 0)', backgroundSize: '24px 24px', pointerEvents: 'none' }} />

        <div style={{ maxWidth: 760, margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(214,156,71,0.18)', border: '1px solid rgba(214,156,71,0.35)', borderRadius: 999, padding: '0.35rem 1rem', marginBottom: '1.75rem' }}>
            <span style={{ color: '#d69c47', fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.04em' }}>✦ BUILT FOR EDUCATORS</span>
          </div>

          <h1 style={{ color: '#f8f7f4', fontSize: 'clamp(2.5rem, 6vw, 4rem)', fontWeight: 900, lineHeight: 1.1, marginBottom: '1.5rem', letterSpacing: '-0.03em' }}>
            Master Your Classroom,<br />
            <span style={{ color: '#d69c47' }}>Not Your Paperwork.</span>
          </h1>

          <p style={{ color: '#a3d3b6', fontSize: 'clamp(1rem, 2.5vw, 1.2rem)', lineHeight: 1.7, marginBottom: '2.5rem', maxWidth: 560, margin: '0 auto 2.5rem' }}>
            The all-in-one platform for tuition centers and schools to manage students, track attendance, and handle fees — effortlessly.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'center' }}>
            <Link href="/login" style={{ background: '#d69c47', color: '#0b301e', fontWeight: 800, padding: '0.875rem 2rem', borderRadius: 12, fontSize: '1rem', display: 'inline-flex', alignItems: 'center', gap: 8, boxShadow: '0 4px 20px rgba(214,156,71,0.35)' }}>
              Get Started Free →
            </Link>
            <a href="#features" style={{ background: 'rgba(255,255,255,0.1)', color: '#f8f7f4', fontWeight: 600, padding: '0.875rem 2rem', borderRadius: 12, fontSize: '1rem', border: '1px solid rgba(255,255,255,0.15)', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              See Features ↓
            </a>
          </div>
        </div>

        {/* Stats row */}
        <div style={{ maxWidth: 600, margin: '4rem auto 0', display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem' }}>
          {[['500+', 'Students Managed'], ['98%', 'Satisfaction Rate'], ['2 min', 'To Mark Attendance']].map(([num, label]) => (
            <div key={label} style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, padding: '1.25rem 0.75rem', textAlign: 'center' }}>
              <p style={{ color: '#d69c47', fontSize: '1.75rem', fontWeight: 900, lineHeight: 1 }}>{num}</p>
              <p style={{ color: '#6db990', fontSize: '0.75rem', fontWeight: 500, marginTop: 4 }}>{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" style={{ maxWidth: 1100, margin: '0 auto', padding: '5rem 1.5rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h2 style={{ color: '#141410', fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', fontWeight: 800, marginBottom: '0.75rem' }}>
            Everything you need, nothing you don&apos;t.
          </h2>
          <p style={{ color: '#787860', fontSize: '1.05rem', maxWidth: 480, margin: '0 auto' }}>
            Powerful tools designed specifically for educators and institution owners.
          </p>
        </div>

        <style>{`.feat-card { background:#fff; border:1px solid #ede9df; border-radius:16px; padding:2rem; box-shadow:0 1px 4px rgba(0,0,0,0.06); transition:box-shadow 0.2s, transform 0.2s; } .feat-card:hover { box-shadow:0 8px 24px rgba(0,0,0,0.10); transform:translateY(-2px); }`}</style>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {features.map((f) => (
            <div key={f.title} className="feat-card">
              <div style={{ width: 48, height: 48, background: f.color, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', marginBottom: '1.25rem' }}>
                {f.icon}
              </div>
              <h3 style={{ color: '#141410', fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem' }}>{f.title}</h3>
              <p style={{ color: '#787860', fontSize: '0.9rem', lineHeight: 1.65 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA BANNER */}
      <section style={{ background: '#0b301e', backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.06) 1px, transparent 0)', backgroundSize: '20px 20px', padding: '4rem 1.5rem', textAlign: 'center' }}>
        <div style={{ maxWidth: 560, margin: '0 auto' }}>
          <h2 style={{ color: '#f8f7f4', fontSize: 'clamp(1.5rem, 4vw, 2.25rem)', fontWeight: 800, marginBottom: '1rem' }}>
            Ready to simplify your institution?
          </h2>
          <p style={{ color: '#6db990', marginBottom: '2rem', fontSize: '1rem' }}>
            Join hundreds of educators already using AcademiaTrack.
          </p>
          <Link href="/login" style={{ background: '#d69c47', color: '#0b301e', fontWeight: 800, padding: '0.875rem 2rem', borderRadius: 12, fontSize: '1rem', display: 'inline-flex', alignItems: 'center', gap: 8, boxShadow: '0 4px 20px rgba(214,156,71,0.35)' }}>
            Start Now — It&apos;s Free →
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ backgroundColor: '#061d12', padding: '1.5rem', textAlign: 'center', color: '#3d9e6e', fontSize: '0.8rem' }}>
        © {new Date().getFullYear()} AcademiaTrack. Designed for educators.
      </footer>
    </div>
  );
}
