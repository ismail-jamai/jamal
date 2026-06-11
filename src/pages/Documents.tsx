import React, { useState, useMemo } from 'react';
import { useStore, BusinessDocument, DocumentType } from '../store';
import { useNavigate } from 'react-router-dom';
import { FileText, Search, Plus, Filter, Download, MessageCircle, Mail, Printer, MoreHorizontal, Eye, Copy, ArrowRightLeft, FileCheck, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../lib/utils';

export default function Documents() {
  const navigate = useNavigate();
  const { documents, deleteDocument, updateDocumentStatus, settings } = useStore();
  
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredDocs = useMemo(() => {
    return documents.filter(d => {
      const matchSearch = d.number.toLowerCase().includes(search.toLowerCase()) || d.customerName.toLowerCase().includes(search.toLowerCase());
      const matchType = typeFilter === 'all' || d.type === typeFilter;
      const matchStatus = statusFilter === 'all' || d.status === statusFilter;
      return matchSearch && matchType && matchStatus;
    }).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [documents, search, typeFilter, statusFilter]);

  const exportCSV = () => {
    const header = 'Number,Type,Date,Client,Total,Status\n';
    const rows = filteredDocs.map(d => `${d.number},${d.type},${d.date},"${d.customerName}",${d.total},${d.status}`).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'documents_export.csv';
    a.click();
    toast.success('Exported to CSV');
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'paid': return 'bg-green-100 text-green-700';
      case 'sent': return 'bg-blue-100 text-blue-700';
      case 'overdue': return 'bg-red-100 text-red-700';
      case 'draft': return 'bg-gray-100 text-gray-700';
      case 'cancelled': return 'bg-gray-100 text-gray-400 line-through';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getTypeLabel = (type: string) => {
    switch(type) {
      case 'quote': return 'Quote / Devis';
      case 'invoice': return 'Invoice / Facture';
      case 'receipt': return 'Receipt / Reçu';
      case 'purchase_order': return 'PO / Bon de commande';
      case 'credit_note': return 'Credit Note / Avoir';
      default: return type;
    }
  };

  const handlePrintPdf = (doc: BusinessDocument) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    
    // Simulate generic PDF layout for printing
    printWindow.document.write(`
      <html><head><title>${doc.number}</title>
      <style>body{font-family:sans-serif;padding:40px;color:#333} table{width:100%;border-collapse:collapse;margin-top:20px} th,td{border:1px solid #ddd;padding:8px;text-align:left} th{background:#f9f9f9} .right{text-align:right} .header{display:flex;justify-content:space-between;border-bottom:2px solid #333;padding-bottom:20px;margin-bottom:20px}</style>
      </head><body>
      <div class="header">
        <div>
          <h2>${settings.storeName}</h2>
          <p>${settings.storeAddress}<br/>${settings.storeEmail}<br/>${settings.storePhone}</p>
        </div>
        <div class="right">
          <h1 style="color:#666;text-transform:uppercase">${doc.type}</h1>
          <p><strong>No:</strong> ${doc.number}<br/><strong>Date:</strong> ${new Date(doc.date).toLocaleDateString()}</p>
        </div>
      </div>
      <div style="margin-bottom:30px">
        <h3>Bill To:</h3>
        <p><strong>${doc.customerName}</strong><br/>${doc.customerAddress||''}<br/>${doc.customerPhone||''}</p>
      </div>
      <table>
        <tr><th>Description</th><th class="right">Qty</th><th class="right">Price</th><th class="right">Total</th></tr>
        ${doc.lines.map(l => `<tr><td>${l.name}</td><td class="right">${l.quantity}</td><td class="right">${l.unitPrice.toFixed(2)}</td><td class="right">${l.total.toFixed(2)}</td></tr>`).join('')}
      </table>
      <div style="margin-top:30px;width:300px;float:right">
        <table>
          <tr><td>Subtotal</td><td class="right">${doc.subtotal.toFixed(2)}</td></tr>
          <tr><td>Tax</td><td class="right">${doc.vatTotal.toFixed(2)}</td></tr>
          <tr><td><strong>Total</strong></td><td class="right"><strong>${doc.total.toFixed(2)} ${settings.currency}</strong></td></tr>
        </table>
      </div>
      <div style="clear:both;padding-top:40px">${doc.terms ? `<p><strong>Terms:</strong><br/>${doc.terms}</p>` : ''}</div>
      <script>window.print();window.close();</script>
      </body></html>
    `);
  };

  const handleWhatsapp = (doc: BusinessDocument) => {
    let msg = `Bonjour ${doc.customerName},\nVoici votre ${getTypeLabel(doc.type)} N° ${doc.number} d'un montant de ${doc.total.toFixed(2)} ${settings.currency}.\nMerci de votre confiance.`;
    let url = `https://wa.me/?text=${encodeURIComponent(msg)}`;
    if (doc.customerPhone) {
      url = `https://wa.me/${doc.customerPhone.replace(/\\D/g,'')}?text=${encodeURIComponent(msg)}`;
    }
    window.open(url, '_blank');
  };

  const handleEmail = (doc: BusinessDocument) => {
    let subj = `${settings.storeName} - ${getTypeLabel(doc.type)} ${doc.number}`;
    let body = `Bonjour ${doc.customerName},\nVeuillez trouver ci-joint votre document N° ${doc.number}.`;
    let mailto = `mailto:?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
    window.open(mailto, '_blank');
  };

  const handleDelete = (id: string, status: string) => {
    if (status !== 'draft') {
      toast.error('Only drafts can be deleted. Cancel it instead.');
      return;
    }
    if (window.confirm('Delete this draft permanently?')) {
      deleteDocument(id);
      toast.success('Document deleted');
    }
  };

  return (
    <div className="w-full h-full flex flex-col text-sm">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Documents</h1>
          <p className="text-xs text-gray-500 mt-1">Quotes, Invoices, Receipts and Purchase Orders.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => navigate('/documents/new?type=quote')} className="bg-white border border-blue-200 text-blue-700 px-3 py-1.5 rounded text-xs font-semibold hover:bg-blue-50 flex items-center gap-1.5">
            <Plus className="w-4 h-4" /> New Quote
          </button>
          <button onClick={() => navigate('/documents/new?type=invoice')} className="bg-blue-600 border border-blue-700 text-white px-3 py-1.5 rounded text-xs font-semibold hover:bg-blue-700 flex items-center gap-1.5 shadow-sm">
            <Plus className="w-4 h-4" /> New Invoice
          </button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg flex flex-col flex-1 min-h-[500px]">
        {/* Toolbar */}
        <div className="p-4 border-b border-gray-200 flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search number or client..." 
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded focus:ring-1 focus:ring-blue-500 outline-none"
              />
            </div>
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="py-1.5 px-3 text-xs bg-gray-50 border border-gray-200 rounded outline-none">
              <option value="all">All Types</option>
              <option value="quote">Quotes</option>
              <option value="invoice">Invoices</option>
              <option value="receipt">Receipts</option>
              <option value="purchase_order">Purchase Orders</option>
              <option value="credit_note">Credit Notes</option>
            </select>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="py-1.5 px-3 text-xs bg-gray-50 border border-gray-200 rounded outline-none">
              <option value="all">All Status</option>
              <option value="draft">Draft</option>
              <option value="sent">Sent</option>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <button onClick={exportCSV} className="bg-white border border-gray-300 text-gray-700 px-3 py-1.5 rounded text-xs font-semibold hover:bg-gray-50 flex items-center gap-1.5">
            <Download className="w-4 h-4" /> Export
          </button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-x-auto">
          <table className="w-full text-left text-xs align-middle">
            <thead className="bg-gray-50 text-gray-500 border-b border-gray-200">
              <tr>
                <th className="p-3 font-medium uppercase tracking-wider">Number</th>
                <th className="p-3 font-medium uppercase tracking-wider">Type</th>
                <th className="p-3 font-medium uppercase tracking-wider">Date</th>
                <th className="p-3 font-medium uppercase tracking-wider">Client</th>
                <th className="p-3 font-medium uppercase tracking-wider text-right">Total</th>
                <th className="p-3 font-medium uppercase tracking-wider">Status</th>
                <th className="p-3 font-medium text-right uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredDocs.length === 0 ? (
                 <tr>
                 <td colSpan={7} className="text-center py-10 text-gray-400">
                   <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
                   <p>No documents found.</p>
                 </td>
               </tr>
              ) : (
                filteredDocs.map(d => (
                  <tr key={d.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="p-3 font-bold text-blue-600 cursor-pointer hover:underline" onClick={()=>navigate(`/documents/${d.id}`)}>{d.number}</td>
                    <td className="p-3 font-medium text-gray-700">{getTypeLabel(d.type)}</td>
                    <td className="p-3 text-gray-600">{new Date(d.date).toLocaleDateString()}</td>
                    <td className="p-3 text-gray-900 font-medium">{d.customerName}</td>
                    <td className="p-3 text-right font-black text-gray-900">${d.total.toFixed(2)}</td>
                    <td className="p-3">
                      <span className={cn("px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider", getStatusColor(d.status))}>
                        {d.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                         <button onClick={() => handlePrintPdf(d)} className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded" title="Print/PDF"><Printer className="w-4 h-4"/></button>
                         <button onClick={() => handleWhatsapp(d)} className="p-1.5 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded" title="WhatsApp"><MessageCircle className="w-4 h-4"/></button>
                         <button onClick={() => handleEmail(d)} className="p-1.5 text-gray-500 hover:text-orange-600 hover:bg-orange-50 rounded" title="Email"><Mail className="w-4 h-4"/></button>
                         {(d.status === 'draft') && (
                           <button onClick={() => navigate(`/documents/${d.id}/edit`)} className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded" title="Edit"><FileCheck className="w-4 h-4"/></button>
                         )}
                         {(d.type === 'quote' && d.status !== 'cancelled') && (
                           <button onClick={() => {toast.success('Converted to Invoice'); updateDocumentStatus(d.id, 'sent'); }} className="p-1.5 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded" title="Convert to Invoice"><ArrowRightLeft className="w-4 h-4"/></button>
                         )}
                         <button onClick={() => handleDelete(d.id, d.status)} className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded" title="Delete Draft"><Trash2 className="w-4 h-4"/></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
