import { Card, CardContent } from "@/components/ui/Card";

export default function StudentDashboard() {
  const stats = [
    {
      label: "Attendance Rate",
      value: "95%",
      sub: "This month",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
      ),
      color: "text-success",
      iconBg: "bg-success/10 text-success",
      border: "border-l-4 border-success",
    },
    {
      label: "Fee Due",
      value: "₹2,000",
      sub: "Next: July 5",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: "text-danger",
      iconBg: "bg-danger/10 text-danger",
      border: "border-l-4 border-danger",
    },
    {
      label: "Classes Today",
      value: "3",
      sub: "Scheduled",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
      color: "text-primary",
      iconBg: "bg-primary/10 text-primary",
      border: "border-l-4 border-primary",
    },
    {
      label: "Subjects Enrolled",
      value: "5",
      sub: "Active",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      ),
      color: "text-accent",
      iconBg: "bg-accent/10 text-accent",
      border: "border-l-4 border-accent",
    },
  ];

  return (
    <div className="min-h-screen bg-chalk-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-800 tracking-tight">Student Dashboard</h1>
            <p className="text-sm text-ink-400 mt-1">Welcome back! Here's your overview.</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg">S</div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {stats.map((s) => (
            <div key={s.label} className={["bg-white rounded-2xl p-5 shadow-chalk hover:shadow-chalk-md transition-all", s.border].join(" ")}>
              <div className="flex items-start justify-between gap-2 mb-3">
                <p className="text-xs font-semibold text-ink-400 uppercase tracking-wider">{s.label}</p>
                <div className={["p-2 rounded-lg", s.iconBg].join(" ")}>{s.icon}</div>
              </div>
              <p className={["text-3xl font-extrabold", s.color].join(" ")}>{s.value}</p>
              <p className="text-xs text-ink-400 mt-1">{s.sub}</p>
            </div>
          ))}
        </div>

        {/* Content panels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-chalk overflow-hidden">
            <div className="px-6 py-4 border-b border-chalk-200">
              <h2 className="font-bold text-ink-700">Today's Schedule</h2>
            </div>
            <div className="flex flex-col items-center justify-center py-16 text-ink-300">
              <svg className="w-12 h-12 mb-3 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-sm text-ink-400">Schedule coming soon</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-chalk overflow-hidden">
            <div className="px-6 py-4 border-b border-chalk-200">
              <h2 className="font-bold text-ink-700">Fee History</h2>
            </div>
            <div className="flex flex-col items-center justify-center py-16 text-ink-300">
              <svg className="w-12 h-12 mb-3 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2" />
              </svg>
              <p className="text-sm text-ink-400">Payment history coming soon</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
