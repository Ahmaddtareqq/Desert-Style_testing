import React from 'react';
import { CheckCircle, ArrowRight, Package, Calendar, MapPin } from 'lucide-react';
import { Order } from '../types';

interface OrderConfirmationProps {
  order: Order | null;
  onNavigate: (view: string) => void;
}

const OrderConfirmation: React.FC<OrderConfirmationProps> = ({ order, onNavigate }) => {
  if (!order) return null;

  // Calculate delivery estimate (5-7 days)
  const deliveryDate = new Date();
  deliveryDate.setDate(deliveryDate.getDate() + 7);
  const deliveryDateString = deliveryDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 py-16 transition-colors duration-300 flex items-center justify-center">
      <div className="max-w-3xl w-full px-4 sm:px-6">
        <div className="bg-white dark:bg-stone-900 rounded-3xl shadow-xl overflow-hidden border border-stone-200 dark:border-stone-800">
          
          <div className="bg-terracotta p-10 text-center text-white">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6 animate-zoom-in">
              <CheckCircle size={40} />
            </div>
            <h1 className="text-3xl md:text-4xl font-serif font-bold mb-2">Order Confirmed!</h1>
            <p className="text-stone-100 opacity-90">Thank you for your purchase. Your order has been received.</p>
          </div>

          <div className="p-8 md:p-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12">
              <div>
                <h3 className="text-sm font-bold text-stone-400 uppercase tracking-wider mb-4">Order Details</h3>
                <div className="space-y-3">
                  <div className="flex items-start">
                     <Package className="text-terracotta mr-3 mt-0.5" size={18} />
                     <div>
                       <p className="font-bold text-stone-900 dark:text-white">Order Number</p>
                       <p className="text-stone-500 dark:text-stone-400 font-mono">{order.id}</p>
                     </div>
                  </div>
                  <div className="flex items-start">
                     <Calendar className="text-terracotta mr-3 mt-0.5" size={18} />
                     <div>
                       <p className="font-bold text-stone-900 dark:text-white">Estimated Delivery</p>
                       <p className="text-stone-500 dark:text-stone-400">{deliveryDateString}</p>
                     </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-stone-400 uppercase tracking-wider mb-4">Shipping To</h3>
                <div className="flex items-start">
                   <MapPin className="text-terracotta mr-3 mt-0.5" size={18} />
                   <div>
                     <p className="font-bold text-stone-900 dark:text-white">{order.customerName}</p>
                     {/* Note: Address isn't in Order type, simplifying for display */}
                     <p className="text-stone-500 dark:text-stone-400 text-sm mt-1">
                       Details sent to your email.
                     </p>
                   </div>
                </div>
              </div>
            </div>

            <div className="bg-stone-50 dark:bg-stone-800/50 rounded-2xl p-6 mb-10">
              <h3 className="text-sm font-bold text-stone-900 dark:text-white mb-4">Items Ordered</h3>
              <div className="space-y-4">
                {order.itemsList.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center border-b border-stone-200 dark:border-stone-700 last:border-0 pb-3 last:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-stone-200 dark:bg-stone-700 rounded-md overflow-hidden">
                        <img src={item.image} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="font-medium text-stone-900 dark:text-white text-sm">{item.title}</p>
                        <p className="text-xs text-stone-500 dark:text-stone-400">Size: {item.size} | Qty: {item.quantity}</p>
                      </div>
                    </div>
                    <span className="font-bold text-stone-900 dark:text-white text-sm">${item.price.toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center mt-6 pt-4 border-t border-stone-200 dark:border-stone-700">
                <span className="font-bold text-stone-900 dark:text-white">Total Amount</span>
                <span className="font-bold text-terracotta text-xl">${order.total.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                onClick={() => onNavigate('home')}
                className="bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 px-8 py-4 font-bold uppercase tracking-wider hover:bg-terracotta dark:hover:bg-stone-300 transition-colors shadow-lg rounded-full"
              >
                Continue Shopping
              </button>
              {order.userId && (
                <button 
                  onClick={() => onNavigate('orders')}
                  className="border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-white px-8 py-4 font-bold uppercase tracking-wider hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors rounded-full flex items-center justify-center"
                >
                  View My Orders <ArrowRight size={16} className="ml-2" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;