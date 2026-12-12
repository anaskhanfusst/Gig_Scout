import React from 'react';
import { X, Printer, Download, CheckCircle2, DollarSign } from 'lucide-react';
import { Invoice } from '../types.ts';

interface InvoiceModalProps {
  invoice: Invoice;
  onClose: () => void;
  onMarkPaid: (invoiceId: string) => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({
  invoice,
  onClose,
  onMarkPaid
}) => {
  const handlePrint = () => {
    window.print();
  };

  const currencySymbol = invoice.currency === 'PKR' ? 'PKR ' : '$';

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#181512] border border-[#2B241D] rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#14110E] border-b border-[#26211C] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-[#F4EBD9]">Invoice {invoice.invoiceNumber}</h3>
            <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
              invoice.status === 'PAID'
                ? 'bg-[#183626] text-[#68D391] border border-[#22543D]'
                : 'bg-[#3D2817] text-[#E07A5F] border border-[#593922]'
            }`}>
              {invoice.status}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="p-1.5 rounded-lg text-[#C4B5A5] hover:text-[#F4EBD9] hover:bg-[#221B16] transition-colors"
              title="Print Invoice"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#8C7F73] hover:text-[#F4EBD9] hover:bg-[#221B16] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Paper Canvas */}
        <div className="p-8 overflow-y-auto space-y-6 text-xs text-[#2B2625] bg-[#FFFDF9]">
          {/* Header */}
          <div className="flex justify-between items-start border-b border-[#E6E1D6] pb-6">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded bg-[#181512] text-white flex items-center justify-center font-serif font-bold text-sm">
                  G
                </div>
                <span className="font-serif text-lg font-bold text-[#181512]">Gig Scout Digital Web Studio</span>
              </div>
              <p className="text-[11px] text-[#6B5E55] mt-1">Autonomous Digital Agency & Edge Web Systems</p>
              <p className="text-[11px] text-[#6B5E55]">Commercial Registration · hello@gigscout.agency</p>
            </div>
            <div className="text-right">
              <h2 className="text-xl font-bold font-serif text-[#181512]">INVOICE</h2>
              <p className="font-mono text-xs text-[#8C7F73] mt-1">{invoice.invoiceNumber}</p>
              <p className="text-[11px] text-[#6B5E55] mt-1">Date: {invoice.date}</p>
              <p className="text-[11px] text-[#6B5E55]">Due: {invoice.dueDate}</p>
            </div>
          </div>

          {/* Billed To */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="font-mono text-[10px] text-[#8C7F73] uppercase tracking-wider block">Billed To:</span>
              <p className="font-bold text-[#181512] text-sm mt-0.5">{invoice.clientName}</p>
              <p className="text-[11px] text-[#6B5E55]">{invoice.clientAddress}</p>
              <p className="text-[11px] text-[#6B5E55]">{invoice.clientEmail}</p>
            </div>
            <div className="text-right">
              <span className="font-mono text-[10px] text-[#8C7F73] uppercase tracking-wider block">Payment Status:</span>
              <p className={`font-mono font-bold text-sm mt-0.5 ${invoice.status === 'PAID' ? 'text-[#183626]' : 'text-[#A04000]'}`}>
                {invoice.status === 'PAID' ? '✓ PAID IN FULL' : 'PAYMENT PENDING'}
              </p>
            </div>
          </div>

          {/* Items Table */}
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#D5CFC2] font-mono text-[10px] uppercase text-[#6B5E55]">
                <th className="py-2">Description</th>
                <th className="py-2 text-center">Qty</th>
                <th className="py-2 text-right">Unit Price</th>
                <th className="py-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE5D9]">
              {invoice.items.map((item, idx) => (
                <tr key={idx}>
                  <td className="py-3 text-[#181512] font-medium">{item.description}</td>
                  <td className="py-3 text-center font-mono">{item.quantity}</td>
                  <td className="py-3 text-right font-mono">{currencySymbol}{item.unitPrice.toLocaleString()}</td>
                  <td className="py-3 text-right font-mono font-bold">{currencySymbol}{item.amount.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals */}
          <div className="flex justify-end pt-4 border-t border-[#D5CFC2]">
            <div className="w-64 space-y-2 text-right">
              <div className="flex justify-between text-[#6B5E55]">
                <span>Subtotal:</span>
                <span className="font-mono">{currencySymbol}{invoice.subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-[#6B5E55]">
                <span>Sales Tax / VAT (0%):</span>
                <span className="font-mono">0.00</span>
              </div>
              <div className="flex justify-between font-bold text-base text-[#181512] border-t border-[#D5CFC2] pt-2">
                <span>Total Due:</span>
                <span className="font-mono text-[#E07A5F]">{currencySymbol}{invoice.total.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="pt-4 border-t border-[#EAE5D9] text-[11px] text-[#6B5E55]">
            <p className="font-semibold text-[#181512]">Payment Instructions & Banking:</p>
            <p className="mt-0.5">{invoice.notes}</p>
            <p className="mt-1 font-mono text-[10px]">Bank Alfalah / Standard Chartered / Wire Transfer: PK36SCBL0000001123456701</p>
          </div>
        </div>

        {/* Modal Bottom Actions */}
        <div className="p-4 bg-[#14110E] border-t border-[#26211C] flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[#221B16] text-[#C4B5A5] hover:text-[#F4EBD9] text-xs font-medium transition-colors"
          >
            Close
          </button>
          {invoice.status !== 'PAID' && (
            <button
              onClick={() => onMarkPaid(invoice.id)}
              className="px-5 py-2 rounded-lg bg-[#68D391] hover:bg-[#52B777] text-[#12100E] text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Mark Invoice as Paid</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
