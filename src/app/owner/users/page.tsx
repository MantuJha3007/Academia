"use client";

import { useState, useEffect } from "react";

type User = { id: string; name: string; email: string; role: string; createdAt: string };

const roleBadge: Record<string, { bg: string; color: string }> = {
  TEACHER: { bg: '#f3e8ff', color: '#7e22ce' },
  STUDENT: { bg: '#eff6ff', color: '#1d4ed8' },
  STAFF:   { bg: '#fffbeb', color: '#92400e' },
};

export default function UsersManagementPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", role: "STUDENT" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<{ message: string; defaultPassword?: string } | null>(null);
  const [search, setSearch] = useState("");

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/users");
      if (!res.ok) throw new Error("Failed to fetch");
      setUsers(await res.json());
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally { setLoading(false); }
  };

  useEffect(() => {
    const timer = setTimeout(() => fetchUsers(), 0);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSubmitting(true); setError(""); setSuccess(null);
    try {
      const res = await fetch("/api/users", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(formData) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create user");
      setSuccess({ message: data.message, defaultPassword: data.user?.defaultPassword });
      setFormData({ name: "", email: "", role: "STUDENT" });
      fetchUsers();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally { setSubmitting(false); }
  };

  const closeModal = () => { setIsModalOpen(false); setSuccess(null); setError(""); };

  const filtered = users.filter((u) =>
    [u.name, u.email, u.role].some((v) => v.toLowerCase().includes(search.toLowerCase()))
  );

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '0.625rem 1rem', border: '1.5px solid #ddd6c8', borderRadius: 9,
    background: '#fff', fontSize: '0.875rem', color: '#141410', outline: 'none',
    fontFamily: 'inherit', display: 'block', marginBottom: '1rem',
  };
  const labelStyle: React.CSSProperties = { display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#3a3a28', marginBottom: '0.3rem', letterSpacing: '0.04em', textTransform: 'uppercase' };

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#141410', letterSpacing: '-0.02em', marginBottom: 4 }}>User Management</h1>
          <p style={{ color: '#787860', fontSize: '0.875rem' }}>
            {loading ? 'Loading…' : `${users.length} member${users.length !== 1 ? 's' : ''} registered`}
          </p>
        </div>
        <button onClick={() => setIsModalOpen(true)} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#1a6e47', color: '#fff', fontWeight: 700, padding: '0.625rem 1.25rem', borderRadius: 10, border: 'none', fontSize: '0.875rem', cursor: 'pointer', boxShadow: '0 2px 8px rgba(26,110,71,0.25)' }}>
          ＋ Add User
        </button>
      </div>

      {/* Error outside modal */}
      {error && !isModalOpen && (
        <div style={{ background: '#fdf1f0', border: '1px solid rgba(192,57,43,0.2)', borderRadius: 10, padding: '0.875rem 1rem', marginBottom: '1.25rem', color: '#c0392b', fontSize: '0.875rem' }}>
          ⚠️ {error}
        </div>
      )}

      {/* Table card */}
      <div style={{ background: '#fff', border: '1px solid #ede9df', borderRadius: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
        {/* Toolbar */}
        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid #ede9df', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1rem' }}>
          <h2 style={{ fontWeight: 700, color: '#141410', fontSize: '0.95rem', flex: 1 }}>All Users</h2>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#a0a080', fontSize: '0.9rem' }}>🔍</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users…"
              style={{ padding: '0.5rem 1rem 0.5rem 2.25rem', border: '1.5px solid #ddd6c8', borderRadius: 9, fontSize: '0.85rem', outline: 'none', background: '#f8f7f4', width: 220, fontFamily: 'inherit', color: '#141410' }}
              onFocus={(e) => { e.target.style.borderColor = '#1a6e47'; e.target.style.boxShadow = '0 0 0 3px rgba(26,110,71,0.12)'; }}
              onBlur={(e) => { e.target.style.borderColor = '#ddd6c8'; e.target.style.boxShadow = 'none'; }}
            />
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div style={{ padding: '4rem', textAlign: 'center', color: '#787860', fontSize: '0.9rem' }}>Loading users…</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '4rem', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '0.75rem', opacity: 0.3 }}>👥</div>
            <p style={{ color: '#787860', fontSize: '0.875rem' }}>
              {search ? 'No users match your search.' : 'No users yet. Add one to get started.'}
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8f7f4' }}>
                  {['Name', 'Email', 'Role', 'Joined'].map((h) => (
                    <th key={h} style={{ textAlign: 'left', padding: '0.75rem 1.25rem', color: '#787860', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', borderBottom: '1px solid #ede9df' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((user) => {
                  const badge = roleBadge[user.role] || { bg: '#f8f7f4', color: '#585840' };
                  return (
                    <tr key={user.id} style={{ borderBottom: '1px solid #f8f7f4', transition: 'background 0.1s' }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLTableRowElement).style.background = '#fafafa'; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLTableRowElement).style.background = 'transparent'; }}
                    >
                      <td style={{ padding: '0.875rem 1.25rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ width: 34, height: 34, background: '#edf6f0', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1a6e47', fontWeight: 700, fontSize: '0.875rem', flexShrink: 0 }}>
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                          <span style={{ fontWeight: 600, color: '#141410' }}>{user.name}</span>
                        </div>
                      </td>
                      <td style={{ padding: '0.875rem 1.25rem', color: '#585840' }}>{user.email}</td>
                      <td style={{ padding: '0.875rem 1.25rem' }}>
                        <span style={{ background: badge.bg, color: badge.color, fontSize: '0.72rem', fontWeight: 700, padding: '0.25rem 0.625rem', borderRadius: 999 }}>{user.role}</span>
                      </td>
                      <td style={{ padding: '0.875rem 1.25rem', color: '#787860', fontSize: '0.8rem' }}>
                        {new Date(user.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div style={{ background: '#fff', borderRadius: 16, width: '100%', maxWidth: 420, boxShadow: '0 20px 60px rgba(0,0,0,0.2)', overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.25rem 1.5rem', borderBottom: '1px solid #ede9df' }}>
              <h2 style={{ fontWeight: 700, fontSize: '1rem', color: '#141410' }}>Create New User</h2>
              <button onClick={closeModal} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#787860', fontSize: '1.25rem', padding: '0.25rem' }}>✕</button>
            </div>
            <div style={{ padding: '1.5rem' }}>
              {success ? (
                <div>
                  <div style={{ background: '#f0faf4', border: '1px solid rgba(39,174,96,0.25)', borderRadius: 10, padding: '1rem', marginBottom: '1rem', color: '#15803d', fontSize: '0.875rem' }}>
                    ✅ {success.message}
                  </div>
                  {success.defaultPassword && (
                    <div style={{ background: '#f8f7f4', border: '1px solid #ede9df', borderRadius: 10, padding: '1rem', marginBottom: '1rem' }}>
                      <p style={{ fontSize: '0.8rem', color: '#787860', marginBottom: '0.5rem' }}>Default Password (also emailed):</p>
                      <code style={{ display: 'block', textAlign: 'center', fontFamily: 'monospace', fontSize: '1.25rem', fontWeight: 700, color: '#141410', letterSpacing: '0.15em', padding: '0.625rem', background: '#fff', border: '1px solid #ddd6c8', borderRadius: 8 }}>
                        {success.defaultPassword}
                      </code>
                    </div>
                  )}
                  <button onClick={closeModal} style={{ width: '100%', padding: '0.75rem', background: '#1a6e47', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700, cursor: 'pointer', fontSize: '0.9rem', fontFamily: 'inherit' }}>
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  {error && (
                    <div style={{ background: '#fdf1f0', border: '1px solid rgba(192,57,43,0.2)', borderRadius: 9, padding: '0.75rem', marginBottom: '1rem', color: '#c0392b', fontSize: '0.85rem' }}>
                      ⚠️ {error}
                    </div>
                  )}
                  <label style={labelStyle}>Full Name</label>
                  <input style={inputStyle} type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="John Doe"
                    onFocus={(e) => { e.target.style.borderColor = '#1a6e47'; e.target.style.boxShadow = '0 0 0 3px rgba(26,110,71,0.12)'; }}
                    onBlur={(e) => { e.target.style.borderColor = '#ddd6c8'; e.target.style.boxShadow = 'none'; }}
                  />
                  <label style={labelStyle}>Email Address</label>
                  <input style={inputStyle} type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="john@example.com"
                    onFocus={(e) => { e.target.style.borderColor = '#1a6e47'; e.target.style.boxShadow = '0 0 0 3px rgba(26,110,71,0.12)'; }}
                    onBlur={(e) => { e.target.style.borderColor = '#ddd6c8'; e.target.style.boxShadow = 'none'; }}
                  />
                  <label style={labelStyle}>Role</label>
                  <select style={{ ...inputStyle, cursor: 'pointer', appearance: 'none' }} value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })}>
                    <option value="STUDENT">Student</option>
                    <option value="TEACHER">Teacher</option>
                  </select>
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button type="button" onClick={closeModal} style={{ flex: 1, padding: '0.75rem', background: '#fff', color: '#3a3a28', border: '1.5px solid #ddd6c8', borderRadius: 10, fontWeight: 600, cursor: 'pointer', fontSize: '0.875rem', fontFamily: 'inherit' }}>
                      Cancel
                    </button>
                    <button type="submit" disabled={submitting} style={{ flex: 1, padding: '0.75rem', background: submitting ? '#3d9e6e' : '#1a6e47', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700, cursor: submitting ? 'wait' : 'pointer', fontSize: '0.875rem', fontFamily: 'inherit' }}>
                      {submitting ? 'Creating…' : 'Create User'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
