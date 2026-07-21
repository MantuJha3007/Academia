import dbConnect from "@/lib/mongoose";
import Class from "@/models/Class";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function TeacherDashboard() {
  const session = await auth();
  if (!session || session.user.role !== "TEACHER") redirect("/login");

  await dbConnect();
  const teacherId = session.user.id;

  // Calculate classes today
  const startOfDay = new Date(); startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(); endOfDay.setHours(23, 59, 59, 999);
  
  const classesToday = await Class.countDocuments({
    teacherId,
    date: { $gte: startOfDay, $lte: endOfDay }
  });
  
  // Calculate total hours logged (from all classes)
  const totalDurationData = await Class.aggregate([
    { $match: { teacherId: teacherId } },
    { $group: { _id: null, totalMins: { $sum: "$durationMins" } } }
  ]);
  const hoursLogged = totalDurationData[0] ? Math.round(totalDurationData[0].totalMins / 60) : 0;

  // Fetch today's classes for the schedule panel
  const todaysClasses = await Class.find({
    teacherId,
    date: { $gte: startOfDay, $lte: endOfDay }
  }).sort({ date: 1 }).lean();

  const metrics = [
    { label: "Classes Today",   value: String(classesToday), sub: "scheduled today", emoji: "📚", color: "#edf6f0", border: "#1a6e47" },
    { label: "Hours Logged",    value: `${hoursLogged} hrs`, sub: "all time",       emoji: "⏳", color: "#fef9ec", border: "#d69c47" },
    { label: "Students",        value: "0",                 sub: "enrolled",        emoji: "👥", color: "#f0faf4", border: "#27ae60" },
    { label: "Avg. Attendance", value: "0%",                sub: "across classes",  emoji: "📊", color: "#f8f7f4", border: "#787860" },
  ];

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#141410', letterSpacing: '-0.02em', marginBottom: 4 }}>Teacher Dashboard</h1>
          <p style={{ color: '#787860', fontSize: '0.875rem' }}>Welcome back, {session.user.name || 'Teacher'}!</p>
        </div>
        <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#0b301e', color: '#f8f7f4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.1rem' }}>
          {session.user.name ? session.user.name.charAt(0).toUpperCase() : 'T'}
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

      {/* Panels */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {/* Today's Classes */}
        <div style={{ background: '#fff', border: '1px solid #ede9df', borderRadius: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
          <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid #ede9df' }}>
            <h2 style={{ fontWeight: 700, color: '#141410', fontSize: '0.95rem' }}>Today&apos;s Classes</h2>
          </div>
          {todaysClasses.length > 0 ? (
            <div>
              {todaysClasses.map((c: { _id: string, topic: string, date: string, durationMins: number }) => (
                <div key={c._id.toString()} style={{ padding: '1rem 1.5rem', borderBottom: '1px solid #f8f7f4' }}>
                  <p style={{ fontWeight: 700, color: '#141410', fontSize: '0.9rem' }}>{c.topic}</p>
                  <p style={{ fontSize: '0.8rem', color: '#787860', marginTop: 2 }}>
                    {new Date(c.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {c.durationMins} mins
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem 2rem', textAlign: 'center' }}>
              <div style={{ fontSize: '3rem', marginBottom: '0.75rem', opacity: 0.35 }}>📅</div>
              <p style={{ color: '#787860', fontSize: '0.875rem' }}>No classes scheduled today</p>
            </div>
          )}
        </div>

        {/* Mark Attendance Panel */}
        <div style={{ background: '#fff', border: '1px solid #ede9df', borderRadius: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
          <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid #ede9df', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 style={{ fontWeight: 700, color: '#141410', fontSize: '0.95rem' }}>Mark Attendance</h2>
            <span style={{ background: '#f8f7f4', color: '#787860', fontSize: '0.7rem', padding: '0.25rem 0.625rem', borderRadius: 999, border: '1px solid #ede9df' }}>Coming soon</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem 2rem', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '0.75rem', opacity: 0.35 }}>✅</div>
            <p style={{ color: '#787860', fontSize: '0.875rem' }}>Attendance marking tool will be implemented here.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
