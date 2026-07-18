import { PrismaClient } from '@prisma/client';
import { updateInvoiceStatus } from './actions';

const prisma = new PrismaClient();

export default async function Dashboard() {
  const invoices = await prisma.invoice.findMany({
    include: { doctor: true },
    orderBy: { createdAt: 'desc' },
  });

  // --- KPI BERECHNUNGEN (Operations Logik) ---
  const totalInvoices = invoices.length;
  
  // 1. Offenes finanzielles Volumen (Pending)
  const pendingAmount = invoices
    .filter((inv) => inv.status === 'PENDING')
    .reduce((sum, inv) => sum + inv.amount, 0);

  // 2. Anzahl der KI-Auffälligkeiten
  const flaggedCount = invoices.filter((inv) => inv.status === 'FLAGGED').length;

  // 3. Automatisierungsquote (Wie viel % gehen sofort durch?)
  const approvedCount = invoices.filter((inv) => inv.status === 'APPROVED').length;
  const autoRate = totalInvoices > 0 ? Math.round((approvedCount / totalInvoices) * 100) : 0;

  return (
    <main className="p-8 bg-gray-50 min-h-screen text-black">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">TeleClinic AutoBill-Ops</h1>
          <p className="text-gray-600 mt-2">
            Proof of Concept: Automatisierte Rechnungsprüfung (GOÄ/EBM)
          </p>
        </header>

        {/* --- KPI HEADER START --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Offenes Volumen (Pending)</h3>
            <p className="mt-2 text-3xl font-semibold text-gray-900">{pendingAmount.toFixed(2)} €</p>
            <p className="mt-1 text-sm text-gray-500">Wartet auf manuelle Freigabe</p>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">KI-Auffälligkeiten</h3>
            <p className="mt-2 text-3xl font-semibold text-red-600">{flaggedCount}</p>
            <p className="mt-1 text-sm text-gray-500">Regelverstöße erkannt</p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Automatisierungsquote</h3>
            <div className="flex items-baseline gap-2 mt-2">
              <p className="text-3xl font-semibold text-green-600">{autoRate}%</p>
              <span className="text-sm text-gray-500">Straight-Through-Processing</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
              <div className="bg-green-500 h-2 rounded-full" style={{ width: `${autoRate}%` }}></div>
            </div>
          </div>
        </div>
        {/* --- KPI HEADER END --- */}

        <div className="bg-white shadow-sm rounded-lg overflow-hidden border border-gray-200">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rechnung</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Arzt</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Betrag & Typ</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">KI-Feedback (Regelwerk)</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Aktionen</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {invoices.map((invoice) => {
                const approveAction = updateInvoiceStatus.bind(null, invoice.id, 'APPROVED');
                const flagAction = updateInvoiceStatus.bind(null, invoice.id, 'FLAGGED');

                return (
                  <tr key={invoice.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {invoice.invoiceNumber}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {invoice.doctor.name}
                      <br />
                      <span className="text-xs text-gray-400">{invoice.doctor.specialty}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {invoice.amount.toFixed(2)} €
                      <span className="ml-2 px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                        {invoice.billingType}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                        ${invoice.status === 'APPROVED' ? 'bg-green-100 text-green-800' : ''}
                        ${invoice.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' : ''}
                        ${invoice.status === 'FLAGGED' ? 'bg-red-100 text-red-800' : ''}`}
                      >
                        {invoice.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-red-600 font-medium max-w-md" style={{ whiteSpace: 'normal', wordWrap: 'break-word' }}>
                      {invoice.aiFeedback || <span className="text-gray-400 font-normal">Keine Auffälligkeiten</span>}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium flex justify-end gap-2">
                      {invoice.status !== 'APPROVED' && (
                        <form action={approveAction}>
                          <button type="submit" className="text-white bg-green-600 hover:bg-green-700 px-3 py-1 rounded shadow-sm text-xs transition-colors">
                            Freigeben
                          </button>
                        </form>
                      )}
                      {invoice.status !== 'FLAGGED' && (
                        <form action={flagAction}>
                          <button type="submit" className="text-white bg-red-600 hover:bg-red-700 px-3 py-1 rounded shadow-sm text-xs transition-colors">
                            Markieren
                          </button>
                        </form>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}