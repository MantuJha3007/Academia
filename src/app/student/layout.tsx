import { Sidebar } from "@/components/ui/Sidebar";

const studentNavItems = [
  { href: "/student", label: "Dashboard", emoji: "🏠" },
];

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f8f7f4' }}>
      <Sidebar navItems={studentNavItems} role="STUDENT" />
      <main style={{ flex: 1, padding: '2rem', overflowY: 'auto', minWidth: 0 }}>
        {children}
      </main>
    </div>
  );
}
