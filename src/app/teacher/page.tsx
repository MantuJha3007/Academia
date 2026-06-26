export default function TeacherDashboard() {
  const stats = [
    {
      label: "Classes Today",
      value: "3",
      sub: "Scheduled",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
      iconBg: "bg-primary/10 text-primary",
      border: "border-l-4 border-primary",
      value_color: "text-primary",
    },
    {
      label: "Hours Logged",
      value: "12 hrs",
      sub: "This week",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      iconBg: "bg-accent/10 text-accent",
      border: "border-l-4 border-accent",
      value_color: "text-ink-800",
    },
    {
      label: "Students",
      value: "42",
      sub: "Enrolled",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
      iconBg: "bg-success/10 text-success",
      border: "border-l-4 border-success",
      value_color: "text-ink-800",
    },
    {
      label: "Avg. Attendance",
      value: "88%",
      sub: "Across classes",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2m-6 9l2 2 4-4" />
        </svg>
      ),
      iconBg: "bg-board-200/50 text-board-600",
      border: "border-l-4 border-board-400",
      value_color: "text-ink-800",
    },
  ];

  return (
    <div className="min-h-screen bg-chalk-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-800 tracking-tight">Teacher Dashboard</h1>
            <p className="text-sm text-ink-400 mt-1">Welcome back! Here's your classroom overview.</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-board-700 text-chalk-100 flex items-center justify-center font-bold text-lg">T</div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {stats.map((s) => (
            <div key={s.label} className={["bg-white rounded-2xl p-5 shadow-chalk hover:shadow-chalk-md transition-all", s.border].join(" ")}>
              <div className="flex items-start justify-between gap-2 mb-3">
                <p className="text-xs font-semibold text-ink-400 uppercase tracking-wider">{s.label}</p>
                <div className={["p-2 rounded-lg", s.iconBg].join(" ")}>{s.icon}</div>
              </div>
              <p className={["text-3xl font-extrabold", s.value_color].join(" ")}>{s.value}</p>
              <p className="text-xs text-ink-400 mt-1">{s.sub}</p>
            </div>
          ))}
        </div>

        {/* Content panels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-chalk overflow-hidden">
            <div className="px-6 py-4 border-b border-chalk-200">
              <h2 className="font-bold text-ink-700">Today's Classes</h2>
            </div>
            <div className="flex flex-col items-center justify-center py-16 text-ink-300">
              <svg className="w-12 h-12 mb-3 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-sm text-ink-400">Class schedule coming soon</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-chalk overflow-hidden">
            <div className="px-6 py-4 border-b border-chalk-200">
              <h2 className="font-bold text-ink-700">Mark Attendance</h2>
            </div>
            <div className="flex flex-col items-center justify-center py-16 text-ink-300">
              <svg className="w-12 h-12 mb-3 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2m-6 9l2 2 4-4" />
              </svg>
              <p className="text-sm text-ink-400">Attendance tool coming soon</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
