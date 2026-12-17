import { Receipt, Download, CheckCircle2, AlertCircle, Clock, Loader2 } from 'lucide-react'
import type { BillingInvoice } from '../../lib/stripe'

interface InvoiceHistoryTableProps {
  invoices: BillingInvoice[]
  loading: boolean
  error: string | null
}

function formatInvoiceDate(isoDate: string | null): string {
  if (!isoDate) return '—'
  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) return '—'
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed)
}

function formatInvoiceAmount(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: currency || 'GBP',
    }).format(amount)
  } catch {
    return `£${amount.toFixed(2)}`
  }
}

export const InvoiceHistoryTable = ({ invoices, loading, error }: InvoiceHistoryTableProps) => {
  return (
    <div className="rounded-xl border border-hairline bg-surface p-6 space-y-4">
      <div className="flex items-center space-x-3 pb-4 border-b border-hairline">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-subtle border border-hairline text-ink-secondary">
          <Receipt className="h-4 w-4" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-ink">Billing History & VAT Invoices</h3>
          <p className="text-xs text-ink-secondary">UK VAT compliant payment receipts for coaching expenses</p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-8 text-xs text-ink-secondary">
          <Loader2 className="h-4 w-4 animate-spin text-accent-text" />
          <span>Loading Stripe invoices...</span>
        </div>
      ) : error ? (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-500">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : invoices.length === 0 ? (
        <div className="py-8 text-center text-xs text-ink-secondary">
          No invoices found yet. Invoices will appear here after your first subscription payment.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-hairline text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                <th className="py-3 px-2">Invoice #</th>
                <th className="py-3 px-2">Billing Date</th>
                <th className="py-3 px-2">Plan Details</th>
                <th className="py-3 px-2">Amount</th>
                <th className="py-3 px-2">Status</th>
                <th className="py-3 px-2 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {invoices.map((inv) => {
                const isPaid = inv.status === 'paid'
                return (
                  <tr key={inv.id} className="hover:bg-surface-subtle transition-colors">
                    <td className="py-3 px-2 font-mono tabular-nums font-medium text-ink">{inv.number}</td>
                    <td className="py-3 px-2 tabular-nums text-ink-secondary">{formatInvoiceDate(inv.date)}</td>
                    <td className="py-3 px-2 text-ink-secondary">{inv.description}</td>
                    <td className="py-3 px-2 font-semibold tabular-nums text-ink">
                      {formatInvoiceAmount(inv.amount, inv.currency)}
                    </td>
                    <td className="py-3 px-2">
                      {isPaid ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-bold uppercase text-accent-text border border-accent-border">
                          <CheckCircle2 className="h-3 w-3" />
                          <span>PAID</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-500 border border-amber-500/30">
                          <Clock className="h-3 w-3" />
                          <span>{inv.status.toUpperCase()}</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-2 text-right">
                      {inv.pdfUrl ? (
                        <a
                          href={inv.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-ink-secondary hover:text-accent-text transition-colors"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>PDF</span>
                        </a>
                      ) : (
                        <span className="text-ink-muted">—</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
