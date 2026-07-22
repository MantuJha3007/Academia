import dbConnect from "@/lib/mongoose";
import Fee from "@/models/Fee";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function OwnerFeesPage() {
  const session = await auth();
  if (!session || session.user.role !== "OWNER") redirect("/login");

  await dbConnect();

  const feeRecords = await Fee.find({}).populate('studentId', 'name email').sort({ createdAt: -1 }).lean();

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.75rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#141410', letterSpacing: '-0.02em', marginBottom: 4 }}>Fee Management</h1>
          <p style={{ color: '#787860', fontSize: '0.875rem' }}>Track and manage student fee invoices.</p>
        </div>
      </div>

      <div style={{ background: '#fff', border: '1px solid #ede9df', borderRadius: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid #ede9df', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontWeight: 700, color: '#141410', fontSize: '0.95rem' }}>All Invoices</h2>
          <span style={{ background: '#f8f7f4', color: '#787860', fontSize: '0.7rem', padding: '0.25rem 0.625rem', borderRadius: 999, border: '1px solid #ede9df' }}>
            {feeRecords.length} record{feeRecords.length !== 1 ? 's' : ''}
          </span>
        </div>

        {feeRecords.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8f7f4' }}>
                  {['Student', 'Amount', 'Fee Type', 'Payment Method', 'Status', 'Due Date'].map((h) => (
                    <th key={h} style={{ textAlign: 'left', padding: '0.75rem 1.25rem', color: '#787860', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', borderBottom: '1px solid #ede9df' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {feeRecords.map((fee: { _id: string, amount: number, feeType: string, paymentMethod?: string, isPaid: boolean, dueDate?: string, studentId?: { name?: string, email?: string } }) => (
                  <tr key={fee._id.toString()} style={{ borderBottom: '1px solid #f8f7f4' }}>
                    <td style={{ padding: '0.875rem 1.25rem', fontWeight: 600, color: '#141410' }}>
                      {fee.studentId?.name || 'Unknown Student'}
                    </td>
                    <td style={{ padding: '0.875rem 1.25rem', fontWeight: 700, color: '#141410' }}>₹{fee.amount.toLocaleString("en-IN")}</td>
                    <td style={{ padding: '0.875rem 1.25rem', color: '#585840' }}>{fee.feeType}</td>
                    <td style={{ padding: '0.875rem 1.25rem', color: '#585840' }}>{fee.paymentMethod || '—'}</td>
                    <td style={{ padding: '0.875rem 1.25rem' }}>
                      {fee.isPaid ? (
                        <span style={{ background: '#f0faf4', color: '#27ae60', fontSize: '0.72rem', fontWeight: 700, padding: '0.25rem 0.625rem', borderRadius: 999 }}>Paid</span>
                      ) : (
                        <span style={{ background: '#fdf1f0', color: '#c0392b', fontSize: '0.72rem', fontWeight: 700, padding: '0.25rem 0.625rem', borderRadius: 999 }}>Unpaid</span>
                      )}
                    </td>
                    <td style={{ padding: '0.875rem 1.25rem', color: '#787860', fontSize: '0.8rem' }}>
                      {fee.dueDate ? new Date(fee.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem 2rem', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '0.75rem', opacity: 0.35 }}>💰</div>
            <p style={{ color: '#787860', fontSize: '0.875rem' }}>No fee invoices created yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
