import dbConnect from "@/lib/mongoose";
import Fee from "@/models/Fee";
import Attendance from "@/models/Attendance";
import User from "@/models/User";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function OwnerDashboard() {
  const session = await auth();
  if (!session || session.user.role !== "OWNER") redirect("/login");

  await dbConnect();

  const totalRevenueData = await Fee.aggregate([
    { $match: { isPaid: true } },
    { $group: { _id: null, amount: { $sum: "$amount" } } }
  ]);
  const totalRevenue = totalRevenueData[0]?.amount || 0;

  const outstandingFeesData = await Fee.aggregate([
    { $match: { isPaid: false } },
    { $group: { _id: null, amount: { $sum: "$amount" } } }
  ]);
  const outstandingFees = outstandingFeesData[0]?.amount || 0;

  const startOfDay = new Date(); startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(); endOfDay.setHours(23, 59, 59, 999);
  
  const todaysAttendance = await Attendance.find({
    date: { $gte: startOfDay, $lte: endOfDay },
    present: true
  }).populate('userId', 'role').lean();

  const studentsPresent = todaysAttendance.filter((a: { userId?: { role?: string } }) => a.userId?.role === "STUDENT").length;
  const teachersPresent = todaysAttendance.filter((a: { userId?: { role?: string } }) => a.userId?.role === "TEACHER").length;
  
  const totalUsers = await User.countDocuments({ role: { $ne: "OWNER" } });

  const metrics = [
    { label: "Total Revenue",      value: `₹${Number(totalRevenue).toLocaleString("en-IN")}`,      emoji: "💰", color: "#f0faf4", accent: "#27ae60", border: "#27ae60" },
    { label: "Outstanding Fees",   value: `₹${Number(outstandingFees).toLocaleString("en-IN")}`,   emoji: "⚠️", color: "#fdf1f0", accent: "#c0392b", border: "#c0392b" },
    { label: "Students Present",   value: String(studentsPresent),  sub: "today", emoji: "📚", color: "#edf6f0", accent: "#1a6e47", border: "#1a6e47" },
    { label: "Teachers Present",   value: String(teachersPresent),  sub: "today", emoji: "🎓", color: "#fef9ec", accent: "#d69c47", border: "#d69c47" },
  ];

  const quickActions = [
    { label: "➕ Add New Student",  href: "/owner/users" },
    { label: "➕ Add New Teacher",  href: "/owner/users" },
    { label: "👥 View All Users",    href: "/owner/users" },
    { label: "💰 Manage Fees",       href: "/owner/fees"  },
  ];

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#141410', letterSpacing: '-0.02em', marginBottom: 4 }}>Owner Dashboard</h1>
          <p style={{ color: '#787860', fontSize: '0.875rem' }}>Welcome back! Here&apos;s what&apos;s happening today.</p>
        </div>
        <Link href="/owner/users" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#1a6e47', color: '#fff', fontWeight: 700, padding: '0.625rem 1.25rem', borderRadius: 10, fontSize: '0.875rem', textDecoration: 'none', boxShadow: '0 2px 8px rgba(26,110,71,0.25)' }}>
          👥 Manage Users
        </Link>
      </div>

      {/* Metric cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {metrics.map((m) => (
          <div key={m.label} style={{ background: '#fff', border: '1px solid #ede9df', borderLeft: `4px solid ${m.border}`, borderRadius: 14, padding: '1.25rem 1.5rem', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <p style={{ fontSize: '0.7rem', fontWeight: 700, color: '#787860', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{m.label}</p>
              <div style={{ width: 36, height: 36, background: m.color, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem' }}>{m.emoji}</div>
            </div>
            <p style={{ fontSize: '2rem', fontWeight: 800, color: '#141410', lineHeight: 1 }}>{m.value}</p>
            {m.sub && <p style={{ fontSize: '0.75rem', color: '#787860', marginTop: 4 }}>{m.sub}</p>}
          </div>
        ))}
      </div>

      {/* Lower grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '1.5rem' }}>
        {/* Activity */}
        <div style={{ background: '#fff', border: '1px solid #ede9df', borderRadius: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
          <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid #ede9df', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 style={{ fontWeight: 700, color: '#141410', fontSize: '0.95rem' }}>Recent Activity</h2>
            <span style={{ background: '#f8f7f4', color: '#787860', fontSize: '0.7rem', padding: '0.25rem 0.625rem', borderRadius: 999, border: '1px solid #ede9df' }}>Coming soon</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem 2rem', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '0.75rem', opacity: 0.35 }}>📋</div>
            <p style={{ color: '#787860', fontSize: '0.875rem' }}>Activity feed will be implemented here.</p>
          </div>
        </div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Board stat */}
          <div style={{ background: 'linear-gradient(135deg, #0b301e, #10442b)', backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.07) 1px, transparent 0)', backgroundSize: '20px 20px', borderRadius: 14, padding: '1.5rem', boxShadow: '0 4px 16px rgba(11,48,30,0.3)' }}>
            <p style={{ color: '#6db990', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.5rem' }}>Total Members</p>
            <p style={{ color: '#f8f7f4', fontSize: '3rem', fontWeight: 900, lineHeight: 1 }}>{totalUsers}</p>
            <p style={{ color: '#3d9e6e', fontSize: '0.75rem', marginTop: 4 }}>Excluding owners</p>
          </div>

          {/* Quick actions */}
          <div style={{ background: '#fff', border: '1px solid #ede9df', borderRadius: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
            <div style={{ padding: '0.875rem 1.25rem', borderBottom: '1px solid #ede9df' }}>
              <h2 style={{ fontWeight: 700, color: '#141410', fontSize: '0.9rem' }}>Quick Actions</h2>
            </div>
            <div style={{ padding: '0.5rem' }}>
              {quickActions.map((a) => (
                <Link key={a.label} href={a.href} style={{ display: 'block', padding: '0.6rem 0.875rem', borderRadius: 8, color: '#3a3a28', fontSize: '0.85rem', fontWeight: 500, textDecoration: 'none', transition: 'background 0.15s' }}>
                  {a.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Responsive fix for small screens */}
      <style>{`
        @media (max-width: 768px) {
          div[style*="grid-template-columns: 1fr 320px"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
