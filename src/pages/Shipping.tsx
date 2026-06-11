import React, { useState, useMemo } from 'react';
import { useStore, Shipment } from '../store';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Download, Truck, Edit, Printer, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { downloadCSV } from '../utils/exportCsv';

export default function Shipping() {
  const navigate = useNavigate();
  const { shipments, addShipment, updateShipment } = useStore();
  const [search, setSearch] = useState('');

  const [formModal, setFormModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [orderNumber, setOrderNumber] = useState('');
  const [carrier, setCarrier] = useState('amanah');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [estimatedDate, setEstimatedDate] = useState('');
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [codAmount, setCodAmount] = useState(0);
  const [notes, setNotes] = useState('');

  const filteredShipments = useMemo(() => {
    return shipments.filter(s => {
      const q = search.toLowerCase();
      return s.orderNumber.toLowerCase().includes(q) || 
             s.trackingNumber.toLowerCase().includes(q) || 
             (s.destinationCity || '').toLowerCase().includes(q);
    }).sort((a,b) => new Date(b.estimatedDate).getTime() - new Date(a.estimatedDate).getTime());
  }, [shipments, search]);

  const openNew = () => {
    setEditingId(null);
    setOrderNumber(''); setCarrier('amanah'); setTrackingNumber('');
    setDestinationCity(''); setEstimatedDate(new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]);
    setDeliveryFee(0); setCodAmount(0); setNotes('');
    setFormModal(true);
  };

  const openEdit = (s: Shipment) => {
    setEditingId(s.id);
    setOrderNumber(s.orderNumber); setCarrier(s.carrier); setTrackingNumber(s.trackingNumber);
    setDestinationCity(s.destinationCity); setEstimatedDate(s.estimatedDate.split('T')[0]);
    setDeliveryFee(s.deliveryFee); setCodAmount(s.codAmount); setNotes(s.notes);
    setFormModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumber || !trackingNumber) {
      toast.error('Order number and Tracking number required');
      return;
    }

    const payload = {
      orderNumber, carrier, trackingNumber, destinationCity, estimatedDate: new Date(estimatedDate).toISOString(),
      deliveryFee, codAmount, notes, status: 'pending'
    };

    if (editingId) {
      updateShipment(editingId, payload);
      toast.success('Shipment updated');
    } else {
      addShipment(payload);
      toast.success('Shipment created');
    }
    setFormModal(false);
  };

  const printLabel = (s: Shipment) => {
    const w = window.open('', '_blank');
    if (w) {
      w.document.write(`
        <html>
        <head>
          <style>
            body { font-family: sans-serif; padding: 20px; width: 400px; margin: 0 auto; border: 1px dashed #ccc; }
            .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 20px; }
            .logo { font-size: 24px; font-weight: 900; letter-spacing: -1px; }
            .barcode { height: 60px; background: #eee; margin: 20px 0; text-align: center; line-height: 60px; font-family: monospace; font-size: 20px; letter-spacing: 5px; border: 1px solid #000;}
            .info { margin-bottom: 10px; font-size: 14px; }
            h3 { margin: 0 0 5px 0; font-size: 16px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo">PLATFORM LOGISTICS</div>
            <div style="font-size:12px;margin-top:5px;">Carrier: ${s.carrier.toUpperCase()}</div>
          </div>
          <div class="info"><strong>Ref:</strong> ${s.orderNumber}</div>
          <div class="info"><strong>Tracking:</strong> ${s.trackingNumber}</div>
          <div class="info"><strong>Destination:</strong> ${s.destinationCity}</div>
          ${s.codAmount > 0 ? `<div class="info" style="font-size:18px; font-weight:bold; margin-top:20px; padding:10px; border:2px solid #000; text-align:center;">COD: ${s.codAmount.toFixed(2)} DH</div>` : ''}
          <div class="barcode">|||| | | ||| | || | |||</div>
          <script>window.print();window.close();</script>
        </body>
        </html>
      `);
    }
  };

  return (
    <div className="w-full h-full flex flex-col text-sm">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Shipping & Logistics</h1>
          <p className="text-xs text-gray-500 mt-1">Manage tracking, white-labels, and carrier records.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => {
            downloadCSV('shipments.csv', filteredShipments.map(s => ({ ID: s.id, Order: s.orderNumber, Carrier: s.carrier, Tracking: s.trackingNumber, Status: s.status })));
            toast.success('Exported to CSV');
          }} className="bg-white border border-gray-300 text-gray-700 px-3 py-1.5 rounded text-xs font-semibold hover:bg-gray-50 flex items-center gap-1.5">
            <Download className="w-4 h-4" /> Export
          </button>
          <button onClick={openNew} className="bg-blue-600 border border-blue-700 text-white px-3 py-1.5 rounded text-xs font-semibold hover:bg-blue-700 flex items-center gap-1.5 shadow-sm">
            <Plus className="w-4 h-4" /> Create Shipment
          </button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg flex flex-col flex-1 min-h-[500px]">
        {/* Toolbar */}
        <div className="p-4 border-b border-gray-200 flex gap-3 items-center bg-gray-50/50">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search tracking or order..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>

        <div className="flex-1 overflow-x-auto">
          <table className="w-full text-left text-xs align-middle">
            <thead className="bg-gray-50 text-gray-500 border-b border-gray-200">
              <tr>
                <th className="p-3 font-medium uppercase tracking-wider">Tracking / Carrier</th>
                <th className="p-3 font-medium uppercase tracking-wider">Order Ref</th>
                <th className="p-3 font-medium uppercase tracking-wider">Destination</th>
                <th className="p-3 font-medium uppercase tracking-wider">Est. Delivery</th>
                <th className="p-3 font-medium uppercase tracking-wider text-right">COD</th>
                <th className="p-3 font-medium text-right uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredShipments.length === 0 ? (
                <tr>
                   <td colSpan={6} className="text-center py-12 text-gray-400">
                     <Truck className="w-8 h-8 mx-auto mb-2 opacity-30" />
                     <p>No shipments logged.</p>
                   </td>
                 </tr>
              ) : (
                filteredShipments.map(s => (
                  <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-3">
                      <div className="font-bold text-gray-900 font-mono">{s.trackingNumber}</div>
                      <div className="text-[10px] text-gray-500 uppercase">{s.carrier}</div>
                    </td>
                    <td className="p-3 font-medium text-blue-600">{s.orderNumber}</td>
                    <td className="p-3 text-gray-800">{s.destinationCity}</td>
                    <td className="p-3 text-gray-600">{new Date(s.estimatedDate).toLocaleDateString()}</td>
                    <td className="p-3 text-right">
                      {s.codAmount > 0 ? <span className="font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded">{s.codAmount.toFixed(2)} DH</span> : <span className="text-gray-400">-</span>}
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => printLabel(s)} className="p-1.5 text-gray-500 hover:text-gray-900 border border-transparent rounded hover:border-gray-200 hover:bg-white" title="Print White-Label"><Printer className="w-4 h-4"/></button>
                        <button onClick={() => openEdit(s)} className="p-1.5 text-blue-600 bg-blue-50 border border-blue-100 rounded hover:bg-blue-100"><Edit className="w-4 h-4"/></button>
                        <button onClick={() => { updateShipment(s.id, {status: 'delivered'}); toast.success('Delivered') }} className="p-1.5 text-green-600 bg-green-50 border border-green-100 rounded hover:bg-green-100" title="Mark Delivered"><CheckCircle className="w-4 h-4"/></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {formModal && (
         <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-gray-900 text-[13px]">{editingId ? 'Edit Shipment' : 'Create Shipment'}</h3>
            </div>
            <form onSubmit={handleSave} className="p-5 flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Order Ref</label>
                  <input required type="text" value={orderNumber} onChange={e=>setOrderNumber(e.target.value)} className="w-full text-xs p-2 border border-gray-300 rounded outline-none" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Carrier</label>
                  <select value={carrier} onChange={e=>setCarrier(e.target.value)} className="w-full text-xs p-2 border border-gray-300 rounded outline-none bg-white">
                    <option value="amanah">Amanah</option>
                    <option value="aramex">Aramex</option>
                    <option value="catil">Catil</option>
                    <option value="platform">Platform</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Tracking Number</label>
                  <input required type="text" value={trackingNumber} onChange={e=>setTrackingNumber(e.target.value)} className="w-full text-xs p-2 border border-gray-300 rounded outline-none font-mono" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Destination City</label>
                  <input required type="text" value={destinationCity} onChange={e=>setDestinationCity(e.target.value)} className="w-full text-xs p-2 border border-gray-300 rounded outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Est. Date</label>
                  <input required type="date" value={estimatedDate} onChange={e=>setEstimatedDate(e.target.value)} className="w-full text-xs p-2 border border-gray-300 rounded outline-none" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Deliv Fee</label>
                  <input type="number" min="0" value={deliveryFee} onChange={e=>setDeliveryFee(parseFloat(e.target.value)||0)} className="w-full text-xs p-2 border border-gray-300 rounded outline-none" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">COD Amount</label>
                  <input type="number" min="0" value={codAmount} onChange={e=>setCodAmount(parseFloat(e.target.value)||0)} className="w-full text-xs p-2 border border-gray-300 rounded outline-none" />
                </div>
              </div>
              <div>
                 <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Notes</label>
                 <textarea value={notes} onChange={e=>setNotes(e.target.value)} rows={2} className="w-full text-xs p-2 border border-gray-300 rounded outline-none"></textarea>
              </div>
              <div className="flex gap-2 pt-2 border-t border-gray-100">
                <button type="button" onClick={()=>setFormModal(false)} className="flex-1 py-2 text-gray-600 bg-gray-100 rounded text-xs font-bold hover:bg-gray-200 transition-colors">Cancel</button>
                {editingId && (
                  <button type="button" onClick={(e) => {
                     e.preventDefault(); 
                     const s = { ...shipments.find(x => x.id === editingId) } as Shipment;
                     s.orderNumber = orderNumber; s.carrier = carrier; s.trackingNumber = trackingNumber; 
                     s.destinationCity = destinationCity; s.codAmount = codAmount;
                     printLabel(s);
                  }} className="flex-1 bg-gray-800 text-white py-2 rounded text-xs font-bold hover:bg-gray-900 border border-transparent shadow flex items-center justify-center gap-1.5">Print Label</button>
                )}
                <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded text-xs font-bold hover:bg-blue-700 shadow flex items-center justify-center gap-1.5"><CheckCircle className="w-4 h-4"/> {editingId?'Update':'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
