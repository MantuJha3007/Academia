import { Sidebar } from "@/components/ui/Sidebar";

const ownerNavItems = [
  { href: "/owner",       label: "Dashboard",    emoji: "🏠" },
  { href: "/owner/users", label: "Manage Users",  emoji: "👥" },
  { href: "/owner/fees",  label: "Manage Fees",   emoji: "💰" },
];

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f8f7f4' }}>
      <Sidebar navItems={ownerNavItems} role="OWNER" />
      <main style={{ flex: 1, padding: '2rem', overflowY: 'auto', minWidth: 0 }}>
        {children}
      </main>
    </div>
  );
}
