import dbConnect from "@/lib/mongoose";
import Fee from "@/models/Fee";
import Attendance from "@/models/Attendance";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function StudentDashboard() {
  const session = await auth();
  if (!session || session.user.role !== "STUDENT") redirect("/login");

  await dbConnect();
  const studentId = session.user.id;

  // Calculate Attendance Rate
  const totalClassesAttended = await Attendance.countDocuments({ userId: studentId, present: true });
  const totalClassesRecorded = await Attendance.countDocuments({ userId: studentId });
  const attendanceRate = totalClassesRecorded > 0 
    ? Math.round((totalClassesAttended / totalClassesRecorded) * 100) 
    : 0;

  // Calculate Fee Due
  const feeDueData = await Fee.aggregate([
    { $match: { studentId: studentId, isPaid: false } },
    { $group: { _id: null, amount: { $sum: "$amount" } } }
  ]);
  const feeDue = feeDueData[0]?.amount || 0;

  // Fetch Fee History
  const feeHistory = await Fee.find({ studentId }).sort({ dueDate: -1 }).limit(5).lean();

  const metrics = [
    { label: "Attendance Rate",  value: `${attendanceRate}%`,                      sub: "all time",          emoji: "📊", color: "#f0faf4", border: "#27ae60" },
    { label: "Fee Due",          value: `₹${feeDue.toLocaleString("en-IN")}`,       sub: "total outstanding", emoji: "⚠️", color: "#fdf1f0", border: "#c0392b" },
    { label: "Classes Today",    value: "0",                                       sub: "scheduled today",   emoji: "📚", color: "#edf6f0", border: "#1a6e47" },
    { label: "Subjects Enrolled",value: "0",                                       sub: "active subjects",   emoji: "🎓", color: "#fef9ec", border: "#d69c47" },
  ];

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#141410', letterSpacing: '-0.02em', marginBottom: 4 }}>Student Dashboard</h1>
          <p style={{ color: '#787860', fontSize: '0.875rem' }}>Welcome back, {session.user.name || 'Student'}!</p>
        </div>
        <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#1a6e47', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.1rem' }}>
          {session.user.name ? session.user.name.charAt(0).toUpperCase() : 'S'}
        </div>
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
            <p style={{ fontSize: '0.75rem', color: '#787860', marginTop: 4 }}>{m.sub}</p>
          </div>
        ))}
      </div>

      {/* Content panels */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {/* Today's Schedule */}
        <div style={{ background: '#fff', border: '1px solid #ede9df', borderRadius: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
          <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid #ede9df', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 style={{ fontWeight: 700, color: '#141410', fontSize: '0.95rem' }}>Today&apos;s Schedule</h2>
            <span style={{ background: '#f8f7f4', color: '#787860', fontSize: '0.7rem', padding: '0.25rem 0.625rem', borderRadius: 999, border: '1px solid #ede9df' }}>Coming soon</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem 2rem', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '0.75rem', opacity: 0.35 }}>📅</div>
            <p style={{ color: '#787860', fontSize: '0.875rem' }}>Schedule will be displayed here.</p>
          </div>
        </div>

        {/* Fee History */}
        <div style={{ background: '#fff', border: '1px solid #ede9df', borderRadius: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
          <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid #ede9df' }}>
            <h2 style={{ fontWeight: 700, color: '#141410', fontSize: '0.95rem' }}>Recent Fee History</h2>
          </div>
          {feeHistory.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8f7f4' }}>
                    <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: '#787860', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', borderBottom: '1px solid #ede9df' }}>Amount</th>
                    <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: '#787860', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', borderBottom: '1px solid #ede9df' }}>Type</th>
                    <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: '#787860', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', borderBottom: '1px solid #ede9df' }}>Status</th>
                    <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: '#787860', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', borderBottom: '1px solid #ede9df' }}>Due Date</th>
                  </tr>
                </thead>
                <tbody>
                  {feeHistory.map((f: { _id: string, amount: number, feeType: string, isPaid: boolean, dueDate?: string }) => (
                    <tr key={f._id.toString()} style={{ borderBottom: '1px solid #f8f7f4' }}>
                      <td style={{ padding: '0.75rem 1rem', fontWeight: 700, color: '#141410' }}>₹{f.amount.toLocaleString("en-IN")}</td>
                      <td style={{ padding: '0.75rem 1rem', color: '#585840' }}>{f.feeType}</td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        {f.isPaid ? (
                          <span style={{ background: '#f0faf4', color: '#27ae60', fontSize: '0.72rem', fontWeight: 700, padding: '0.2rem 0.5rem', borderRadius: 999 }}>Paid</span>
                        ) : (
                          <span style={{ background: '#fdf1f0', color: '#c0392b', fontSize: '0.72rem', fontWeight: 700, padding: '0.2rem 0.5rem', borderRadius: 999 }}>Unpaid</span>
                        )}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', color: '#787860', fontSize: '0.8rem' }}>
                        {f.dueDate ? new Date(f.dueDate).toLocaleDateString() : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem 2rem', textAlign: 'center' }}>
              <div style={{ fontSize: '3rem', marginBottom: '0.75rem', opacity: 0.35 }}>💰</div>
              <p style={{ color: '#787860', fontSize: '0.875rem' }}>No payment history found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
