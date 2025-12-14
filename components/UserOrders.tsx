import React, { useState } from 'react';
import { Order, OrderItem } from '../types';
import { Package, ChevronDown, ChevronUp, Clock, CheckCircle, Truck, MapPin, FileText, Calendar, Download, Printer, X, AlertCircle, RefreshCw, Loader2 } from 'lucide-react';
import Modal from './Modal';

interface UserOrdersProps {
  orders: Order[];
}

// Mock Types for the detailed views
interface TrackingDetails {
  trackingNumber: string;
  carrier: string;
  status: 'Ordered' | 'Processing' | 'Shipped' | 'Delivered';
  estimatedDelivery: string;
  history: { date: string; time: string; activity: string; location: string }[];
}

interface InvoiceDetails {
  orderId: string;
  date: string;
  customerName: string;
  billingAddress: string;
  shippingAddress: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
}

const UserOrders: React.FC<UserOrdersProps> = ({ orders }) => {
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  
  // Modal State
  const [activeModal, setActiveModal] = useState<'tracking' | 'invoice' | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  
  // Data State
  const [loading, setLoading] = useState(false);
  const [pdfGenerating, setPdfGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [trackingData, setTrackingData] = useState<TrackingDetails | null>(null);
  const [invoiceData, setInvoiceData] = useState<InvoiceDetails | null>(null);

  const toggleOrder = (id: string) => {
    setExpandedOrder(expandedOrder === id ? null : id);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Delivered': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'Shipped': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      case 'Processing': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
      default: return 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Delivered': return <CheckCircle size={14} className="mr-1" />;
      case 'Shipped': return <Truck size={14} className="mr-1" />;
      case 'Processing': return <Clock size={14} className="mr-1" />;
      default: return null;
    }
  };

  // --- Backend Simulation Logic ---

  const handleTrackShipment = async (order: Order) => {
    setSelectedOrder(order);
    setActiveModal('tracking');
    setLoading(true);
    setError(null);
    setTrackingData(null);

    // Simulate API call
    setTimeout(() => {
      // Mock Error chance (10%)
      if (Math.random() < 0.1) {
        setLoading(false);
        setError("Unable to fetch tracking details. Please try again.");
        return;
      }

      const estDelivery = new Date(order.date);
      estDelivery.setDate(estDelivery.getDate() + 7);

      const history = [
        { date: order.date, time: '10:30 AM', activity: 'Order Placed', location: 'Online Store' }
      ];

      if (order.status !== 'Processing') {
        history.unshift({ date: order.date, time: '02:15 PM', activity: 'Package Processed', location: 'Warehouse, AZ' });
      }
      if (order.status === 'Shipped' || order.status === 'Delivered') {
        history.unshift({ date: new Date(new Date(order.date).getTime() + 86400000).toLocaleDateString(), time: '09:00 AM', activity: 'Shipped via FedEx', location: 'Phoenix, AZ' });
        history.unshift({ date: new Date(new Date(order.date).getTime() + 172800000).toLocaleDateString(), time: '08:45 PM', activity: 'Arrived at Transit Facility', location: 'Los Angeles, CA' });
      }
      if (order.status === 'Delivered') {
         history.unshift({ date: new Date(new Date(order.date).getTime() + 432000000).toLocaleDateString(), time: '01:30 PM', activity: 'Delivered', location: 'Front Porch' });
      }

      setTrackingData({
        trackingNumber: `TRK-${order.id.toUpperCase().replace('ORD-', '')}-${Math.floor(Math.random() * 10000)}`,
        carrier: 'Desert Logistics',
        status: order.status === 'Processing' ? 'Processing' : order.status === 'Shipped' ? 'Shipped' : 'Delivered',
        estimatedDelivery: estDelivery.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }),
        history: history
      });
      setLoading(false);
    }, 1200);
  };

  const handleViewInvoice = async (order: Order) => {
    setSelectedOrder(order);
    setActiveModal('invoice');
    setLoading(true);
    setError(null);
    setInvoiceData(null);

    // Simulate API call
    setTimeout(() => {
      // Recalculate costs to reverse engineer the total
      const subtotal = order.itemsList.reduce((acc, item) => acc + (item.price * item.quantity), 0);
      const tax = subtotal * 0.08;
      // Any remaining amount is shipping
      const shipping = Math.max(0, order.total - subtotal - tax); 

      setInvoiceData({
        orderId: order.id,
        date: order.date,
        customerName: order.customerName,
        billingAddress: "Same as shipping", // Mocked
        shippingAddress: "123 Mirage Way, Sedona, AZ 86336", // Mocked
        items: order.itemsList,
        subtotal,
        tax,
        shipping,
        total: order.total
      });
      setLoading(false);
    }, 1000);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    setPdfGenerating(true);
    // Simulate PDF generation time
    setTimeout(() => {
      setPdfGenerating(false);
      // Trigger print dialog as "Save as PDF" is a browser function
      window.print();
    }, 1500);
  };

  const closeModal = () => {
    setActiveModal(null);
    setSelectedOrder(null);
    setTrackingData(null);
    setInvoiceData(null);
    setPdfGenerating(false);
  };

  // UI Helper for Tracking Progress
  const getProgressStep = (status: string) => {
    if (status === 'Delivered') return 4;
    if (status === 'Shipped') return 3;
    if (status === 'Processing') return 2;
    return 1; // Ordered
  };

  if (orders.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <h1 className="text-3xl font-serif font-bold text-stone-900 dark:text-white mb-8">My Orders</h1>
        <div className="bg-white dark:bg-stone-900 rounded-3xl shadow-sm border border-stone-200 dark:border-stone-800 p-12 flex flex-col items-center">
          <div className="w-16 h-16 bg-stone-100 dark:bg-stone-800 rounded-full flex items-center justify-center mb-4 text-stone-400 dark:text-stone-500">
            <Package size={32} />
          </div>
          <h2 className="text-xl font-medium text-stone-900 dark:text-white mb-2">No orders yet</h2>
          <p className="text-stone-500 dark:text-stone-400">Looks like you haven't placed any orders yet. Start exploring our collection!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <style>
        {`
          @media print {
            body * {
              visibility: hidden;
            }
            #invoice-content, #invoice-content * {
              visibility: visible;
            }
            #invoice-content {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              margin: 0;
              padding: 40px;
              background: white;
              color: black;
              box-shadow: none;
              border: none;
              z-index: 9999;
            }
            .print-hidden {
              display: none !important;
            }
            @page {
              margin: 0;
              size: auto;
            }
          }
        `}
      </style>

      <h1 className="text-3xl font-serif font-bold text-stone-900 dark:text-white mb-8">My Orders</h1>
      
      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="bg-white dark:bg-stone-900 rounded-2xl shadow-sm border border-stone-200 dark:border-stone-800 overflow-hidden transition-all duration-300">
            
            {/* Order Header */}
            <div 
              className="p-6 cursor-pointer hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
              onClick={() => toggleOrder(order.id)}
            >
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-mono font-bold text-stone-900 dark:text-white">{order.id}</span>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center ${getStatusColor(order.status)}`}>
                    {getStatusIcon(order.status)} {order.status}
                  </span>
                </div>
                <p className="text-stone-500 dark:text-stone-400 text-sm">Placed on {order.date}</p>
              </div>

              <div className="flex items-center justify-between w-full md:w-auto gap-8">
                <div className="text-right">
                  <p className="text-sm text-stone-500 dark:text-stone-400">Total</p>
                  <p className="font-bold text-stone-900 dark:text-white">${order.total.toFixed(2)}</p>
                </div>
                <button className="text-stone-400 hover:text-terracotta transition-colors p-2 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800">
                  {expandedOrder === order.id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </button>
              </div>
            </div>

            {/* Expanded Details */}
            {expandedOrder === order.id && (
              <div className="border-t border-stone-100 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-6 animate-in slide-in-from-top-2">
                <h4 className="text-xs font-bold uppercase tracking-widest text-stone-500 dark:text-stone-400 mb-4">Items in this order</h4>
                <div className="space-y-4">
                  {order.itemsList && order.itemsList.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-4 bg-white dark:bg-stone-900 p-4 rounded-xl border border-stone-100 dark:border-stone-800 shadow-sm">
                      <div className="w-16 h-16 bg-stone-200 dark:bg-stone-800 rounded-lg overflow-hidden flex-shrink-0">
                        <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h5 className="font-medium text-stone-900 dark:text-white truncate">{item.title}</h5>
                        <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">Size: <span className="font-semibold">{item.size}</span> | Qty: {item.quantity}</p>
                      </div>
                      <div className="text-right font-bold text-stone-900 dark:text-white">
                        ${item.price.toFixed(2)}
                      </div>
                    </div>
                  ))}
                  {!order.itemsList && <p className="text-sm text-stone-500 italic">Item details unavailable.</p>}
                </div>
                
                <div className="mt-6 pt-6 border-t border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row justify-between items-center gap-4">
                   <button 
                    onClick={(e) => { e.stopPropagation(); handleTrackShipment(order); }}
                    className="flex items-center text-terracotta text-sm font-bold hover:underline px-4 py-2 rounded-lg hover:bg-terracotta/5"
                   >
                     <Truck size={16} className="mr-2" /> Track Shipment
                   </button>
                   <button 
                    onClick={(e) => { e.stopPropagation(); handleViewInvoice(order); }}
                    className="flex items-center text-stone-500 dark:text-stone-400 text-sm font-medium hover:text-stone-900 dark:hover:text-white px-4 py-2 rounded-lg hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors"
                   >
                     <FileText size={16} className="mr-2" /> View Invoice
                   </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* --- TRACKING MODAL --- */}
      <Modal 
        isOpen={activeModal === 'tracking'} 
        onClose={closeModal} 
        title="Track Shipment"
        maxWidth="max-w-xl"
        animationType="slide"
      >
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center">
            <RefreshCw className="animate-spin text-terracotta mb-4" size={32} />
            <p className="text-stone-500 dark:text-stone-400">Locating your package...</p>
          </div>
        ) : error ? (
          <div className="py-8 text-center">
            <div className="bg-red-50 dark:bg-red-900/20 text-red-500 p-4 rounded-xl inline-flex mb-4">
              <AlertCircle size={32} />
            </div>
            <p className="text-stone-800 dark:text-stone-200 mb-6">{error}</p>
            <button 
              onClick={() => selectedOrder && handleTrackShipment(selectedOrder)}
              className="bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 px-6 py-2 rounded-full font-bold uppercase text-sm"
            >
              Retry
            </button>
          </div>
        ) : trackingData ? (
          <div className="space-y-8">
            {/* Header Info */}
            <div className="bg-stone-50 dark:bg-stone-800/50 p-6 rounded-2xl flex flex-col sm:flex-row justify-between gap-4">
              <div>
                <p className="text-xs text-stone-500 dark:text-stone-400 uppercase tracking-wide">Tracking Number</p>
                <p className="text-lg font-mono font-bold text-stone-900 dark:text-white mt-1">{trackingData.trackingNumber}</p>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-2">Carrier: <span className="font-semibold text-stone-700 dark:text-stone-300">{trackingData.carrier}</span></p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-xs text-stone-500 dark:text-stone-400 uppercase tracking-wide">Estimated Delivery</p>
                <p className="text-lg font-bold text-terracotta mt-1">{trackingData.estimatedDelivery}</p>
              </div>
            </div>

            {/* Stepper */}
            <div className="relative">
               <div className="absolute left-[19px] top-4 bottom-4 w-0.5 bg-stone-200 dark:bg-stone-800 -z-10"></div>
               {[
                 { title: 'Order Placed', step: 1 },
                 { title: 'Processing', step: 2 },
                 { title: 'Shipped', step: 3 },
                 { title: 'Delivered', step: 4 }
               ].map((step, idx) => {
                 const currentStep = getProgressStep(trackingData.status);
                 const isCompleted = step.step <= currentStep;
                 const isCurrent = step.step === currentStep;

                 return (
                   <div key={idx} className="flex items-center mb-8 last:mb-0">
                     <div className={`w-10 h-10 rounded-full flex items-center justify-center border-4 ${isCompleted ? 'bg-terracotta border-terracotta text-white' : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-300'}`}>
                        {isCompleted ? <CheckCircle size={16} /> : <span className="text-xs">{step.step}</span>}
                     </div>
                     <div className="ml-4">
                        <p className={`text-sm font-bold ${isCompleted ? 'text-stone-900 dark:text-white' : 'text-stone-400 dark:text-stone-500'}`}>{step.title}</p>
                        {isCurrent && <p className="text-xs text-terracotta font-medium animate-pulse">Current Status</p>}
                     </div>
                   </div>
                 );
               })}
            </div>

            {/* History Feed */}
            <div className="border-t border-stone-100 dark:border-stone-800 pt-6">
               <h4 className="text-xs font-bold uppercase tracking-widest text-stone-500 dark:text-stone-400 mb-4">Shipment Updates</h4>
               <div className="space-y-4 max-h-48 overflow-y-auto custom-scrollbar pr-2">
                 {trackingData.history.map((event, i) => (
                   <div key={i} className="flex gap-4 text-sm">
                      <div className="min-w-[80px] text-stone-500 dark:text-stone-400 text-xs">
                        <p>{event.date}</p>
                        <p>{event.time}</p>
                      </div>
                      <div>
                        <p className="font-bold text-stone-900 dark:text-white">{event.activity}</p>
                        <p className="text-stone-500 dark:text-stone-400 text-xs">{event.location}</p>
                      </div>
                   </div>
                 ))}
               </div>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* --- INVOICE MODAL --- */}
      <Modal 
        isOpen={activeModal === 'invoice'} 
        onClose={closeModal} 
        title="Order Invoice"
        maxWidth="max-w-2xl"
        animationType="scale"
      >
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center">
            <RefreshCw className="animate-spin text-terracotta mb-4" size={32} />
            <p className="text-stone-500 dark:text-stone-400">Generating invoice...</p>
          </div>
        ) : invoiceData ? (
          <div className="bg-white text-stone-900 p-2 sm:p-6" id="invoice-content">
             {/* Header */}
             <div className="flex justify-between items-start border-b border-stone-200 pb-8 mb-8">
               <div>
                 <h2 className="text-3xl font-serif font-bold text-stone-900 mb-2">INVOICE</h2>
                 <p className="text-sm text-stone-500">Order #{invoiceData.orderId}</p>
                 <p className="text-sm text-stone-500">Date: {invoiceData.date}</p>
               </div>
               <div className="text-right">
                 <h3 className="text-xl font-bold uppercase tracking-widest text-terracotta">Desert Style</h3>
                 <p className="text-xs text-stone-500 mt-1">123 Dunes Blvd</p>
                 <p className="text-xs text-stone-500">Scottsdale, AZ 85251</p>
                 <p className="text-xs text-stone-500">support@desertstyle.com</p>
               </div>
             </div>

             {/* Addresses */}
             <div className="grid grid-cols-2 gap-8 mb-8">
               <div>
                 <h4 className="text-xs font-bold uppercase text-stone-400 mb-2">Bill To</h4>
                 <p className="font-bold">{invoiceData.customerName}</p>
                 <p className="text-sm text-stone-600 max-w-[150px]">{invoiceData.billingAddress}</p>
               </div>
               <div className="text-right">
                 <h4 className="text-xs font-bold uppercase text-stone-400 mb-2">Ship To</h4>
                 <p className="font-bold">{invoiceData.customerName}</p>
                 <p className="text-sm text-stone-600 max-w-[150px] ml-auto">{invoiceData.shippingAddress}</p>
               </div>
             </div>

             {/* Items Table */}
             <div className="mb-8 overflow-hidden rounded-lg border border-stone-200">
               <table className="w-full text-left">
                 <thead className="bg-stone-50 text-stone-500 text-xs uppercase font-bold">
                   <tr>
                     <th className="px-4 py-3">Item</th>
                     <th className="px-4 py-3 text-center">Qty</th>
                     <th className="px-4 py-3 text-right">Price</th>
                     <th className="px-4 py-3 text-right">Total</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-stone-100 text-sm">
                   {invoiceData.items.map((item, i) => (
                     <tr key={i}>
                       <td className="px-4 py-3">
                         <p className="font-medium text-stone-900">{item.title}</p>
                         <p className="text-xs text-stone-500">Size: {item.size}</p>
                       </td>
                       <td className="px-4 py-3 text-center text-stone-600">{item.quantity}</td>
                       <td className="px-4 py-3 text-right text-stone-600">${item.price.toFixed(2)}</td>
                       <td className="px-4 py-3 text-right font-medium text-stone-900">${(item.price * item.quantity).toFixed(2)}</td>
                     </tr>
                   ))}
                 </tbody>
               </table>
             </div>

             {/* Totals */}
             <div className="flex justify-end mb-8">
               <div className="w-64 space-y-2">
                 <div className="flex justify-between text-sm text-stone-600">
                   <span>Subtotal</span>
                   <span>${invoiceData.subtotal.toFixed(2)}</span>
                 </div>
                 <div className="flex justify-between text-sm text-stone-600">
                   <span>Tax (8%)</span>
                   <span>${invoiceData.tax.toFixed(2)}</span>
                 </div>
                 <div className="flex justify-between text-sm text-stone-600">
                   <span>Shipping</span>
                   <span>${invoiceData.shipping.toFixed(2)}</span>
                 </div>
                 <div className="flex justify-between text-lg font-bold text-stone-900 border-t border-stone-200 pt-2 mt-2">
                   <span>Total</span>
                   <span>${invoiceData.total.toFixed(2)}</span>
                 </div>
               </div>
             </div>

             {/* Footer Actions */}
             <div className="flex justify-center gap-4 print:hidden print-hidden">
               <button 
                 onClick={handlePrint}
                 className="flex items-center px-6 py-3 bg-stone-900 text-white rounded-xl hover:bg-terracotta transition-colors shadow-lg font-bold text-sm uppercase tracking-wide"
               >
                 <Printer size={16} className="mr-2" /> Print Invoice
               </button>
               <button 
                 onClick={handleDownloadPDF}
                 disabled={pdfGenerating}
                 className="flex items-center px-6 py-3 border border-stone-300 text-stone-700 rounded-xl hover:bg-stone-50 transition-colors font-bold text-sm uppercase tracking-wide disabled:opacity-50 disabled:cursor-not-allowed"
               >
                 {pdfGenerating ? (
                   <><Loader2 size={16} className="mr-2 animate-spin" /> Generating...</>
                 ) : (
                   <><Download size={16} className="mr-2" /> Save as PDF</>
                 )}
               </button>
             </div>
          </div>
        ) : null}
      </Modal>

    </div>
  );
};

export default UserOrders;