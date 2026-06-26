"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

interface NavItem {
  href: string;
  label: string;
  emoji: string;
}

interface SidebarProps {
  navItems: NavItem[];
  role?: string;
}

export function Sidebar({ navItems, role }: SidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const SidebarContent = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: '#0b301e', backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.06) 1px, transparent 0)', backgroundSize: '20px 20px' }}>
      {/* Logo */}
      <div style={{ padding: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 38, height: 38, background: '#d69c47', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.1rem', color: '#0b301e', flexShrink: 0 }}>A</div>
        <div>
          <div style={{ color: '#f8f7f4', fontWeight: 700, fontSize: '0.95rem', lineHeight: 1.2 }}>AcademiaTrack</div>
          {role && <div style={{ color: '#6db990', fontSize: '0.7rem', fontWeight: 500, textTransform: 'capitalize', marginTop: 2 }}>{role.toLowerCase()} panel</div>}
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '1rem 0.75rem', overflowY: 'auto' }}>
        <p style={{ color: '#3d9e6e', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', padding: '0 0.75rem', marginBottom: '0.5rem' }}>Navigation</p>
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '0.625rem 0.875rem', borderRadius: 10, marginBottom: 4,
                textDecoration: 'none', fontSize: '0.875rem', fontWeight: isActive ? 700 : 500,
                backgroundColor: isActive ? 'rgba(214,156,71,0.15)' : 'transparent',
                color: isActive ? '#d69c47' : '#a3d3b6',
                borderLeft: isActive ? '3px solid #d69c47' : '3px solid transparent',
                transition: 'all 0.15s',
              }}
              onMouseEnter={(e) => { if (!isActive) { (e.currentTarget as HTMLAnchorElement).style.backgroundColor = 'rgba(255,255,255,0.06)'; (e.currentTarget as HTMLAnchorElement).style.color = '#f8f7f4'; } }}
              onMouseLeave={(e) => { if (!isActive) { (e.currentTarget as HTMLAnchorElement).style.backgroundColor = 'transparent'; (e.currentTarget as HTMLAnchorElement).style.color = '#a3d3b6'; } }}
            >
              <span style={{ fontSize: '1rem', lineHeight: 1 }}>{item.emoji}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div style={{ padding: '1rem', borderTop: '1px solid rgba(255,255,255,0.08)', textAlign: 'center' }}>
        <p style={{ color: '#3d9e6e', fontSize: '0.7rem' }}>© 2025 AcademiaTrack</p>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        onClick={() => setMobileOpen(true)}
        style={{ position: 'fixed', top: 14, left: 14, zIndex: 60, background: '#0b301e', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, padding: '0.5rem 0.65rem', cursor: 'pointer', display: 'none' }}
        className="sidebar-hamburger"
        aria-label="Open menu"
      >
        <span style={{ display: 'block', width: 20, height: 2, background: '#d69c47', marginBottom: 5, borderRadius: 2 }} />
        <span style={{ display: 'block', width: 20, height: 2, background: '#d69c47', marginBottom: 5, borderRadius: 2 }} />
        <span style={{ display: 'block', width: 20, height: 2, background: '#d69c47', borderRadius: 2 }} />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', zIndex: 50, backdropFilter: 'blur(2px)' }}
        />
      )}

      {/* Desktop sidebar */}
      <aside style={{ width: 240, flexShrink: 0, position: 'sticky', top: 0, height: '100vh' }} className="sidebar-desktop">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <aside style={{ position: 'fixed', top: 0, left: 0, width: 240, height: '100vh', zIndex: 55 }}>
          <SidebarContent />
        </aside>
      )}

      <style>{`
        @media (max-width: 768px) {
          .sidebar-desktop { display: none !important; }
          .sidebar-hamburger { display: flex !important; flex-direction: column; align-items: center; justify-content: center; }
        }
      `}</style>
    </>
  );
}
