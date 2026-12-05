import { Receipt, Download, CheckCircle2 } from 'lucide-react'

interface InvoiceRecord {
  id: string
  date: string
  description: string
  amount: string
  status: 'paid' | 'pending'
  pdfUrl: string
}

const SAMPLE_INVOICES: InvoiceRecord[] = [
  {
    id: 'INV-2026-003',
    date: '01 Nov 2026',
    description: 'Pro Coach Workspace (10 Seats) + Smart Recipe Scanner',
    amount: '£64.98',
    status: 'paid',
    pdfUrl: '#',
  },
  {
    id: 'INV-2026-002',
    date: '01 Oct 2026',
    description: 'Pro Coach Workspace (10 Seats) + Smart Recipe Scanner',
    amount: '£64.98',
    status: 'paid',
    pdfUrl: '#',
  },
  {
    id: 'INV-2026-001',
    date: '01 Sep 2026',
    description: 'Pro Coach Workspace (10 Seats) - Base Subscription',
    amount: '£49.99',
    status: 'paid',
    pdfUrl: '#',
  },
]

export const InvoiceHistoryTable = () => {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 backdrop-blur space-y-4">
      <div className="flex items-center space-x-3 pb-4 border-b border-zinc-800">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-800 text-zinc-300">
          <Receipt className="h-4 w-4" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-white">Billing History & VAT Invoices</h3>
          <p className="text-xs text-zinc-400">UK VAT compliant payment receipts for coaching expenses</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-zinc-800 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              <th className="py-3 px-2">Invoice #</th>
              <th className="py-3 px-2">Billing Date</th>
              <th className="py-3 px-2">Plan Details</th>
              <th className="py-3 px-2">Amount (GBP)</th>
              <th className="py-3 px-2">Status</th>
              <th className="py-3 px-2 text-right">Receipt</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/80">
            {SAMPLE_INVOICES.map((inv) => (
              <tr key={inv.id} className="hover:bg-zinc-800/30 transition-colors">
                <td className="py-3 px-2 font-mono font-medium text-white">{inv.id}</td>
                <td className="py-3 px-2 text-zinc-300">{inv.date}</td>
                <td className="py-3 px-2 text-zinc-300">{inv.description}</td>
                <td className="py-3 px-2 font-semibold text-white">{inv.amount}</td>
                <td className="py-3 px-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/20">
                    <CheckCircle2 className="h-3 w-3" />
                    <span>PAID</span>
                  </span>
                </td>
                <td className="py-3 px-2 text-right">
                  <a
                    href={inv.pdfUrl}
                    onClick={(e) => {
                      e.preventDefault()
                      alert(`Downloading UK VAT receipt ${inv.id}`)
                    }}
                    className="inline-flex items-center gap-1 text-zinc-400 hover:text-emerald-400 transition-colors"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>PDF</span>
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
