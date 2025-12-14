import React from 'react';
import { Trash2, Minus, Plus, ArrowLeft, ArrowRight } from 'lucide-react';
import { CartItem, Product } from '../types';

interface CartProps {
  items: CartItem[];
  onUpdateQuantity: (uniqueId: string, delta: number) => void;
  onRemoveItem: (uniqueId: string) => void;
  onNavigate: (view: string) => void;
  onProductClick: (product: Product) => void;
}

const Cart: React.FC<CartProps> = ({ items, onUpdateQuantity, onRemoveItem, onNavigate, onProductClick }) => {
  const subtotal = items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const taxRate = 0.08;
  const tax = subtotal * taxRate;
  const total = subtotal + tax;

  const handleCheckout = () => {
    if (items.length === 0) {
      alert("Your cart is empty, add products first.");
      return;
    }
    onNavigate('checkout');
  };

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-stone-50 dark:bg-stone-950 px-4">
        <h2 className="text-3xl font-serif font-bold text-stone-900 dark:text-stone-100 mb-4">Your Cart is Empty</h2>
        <p className="text-stone-500 dark:text-stone-400 mb-8">Looks like you haven't added any desert essentials yet.</p>
        <button 
          onClick={() => onNavigate('new-arrivals')}
          className="bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 px-8 py-3 font-medium uppercase tracking-wider hover:bg-terracotta dark:hover:bg-stone-300 transition-colors shadow-lg rounded-full"
        >
          Start Shopping
        </button>
      </div>
    );
  }

  return (
    <section className="bg-stone-50 dark:bg-stone-950 min-h-screen py-12 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <button 
          onClick={() => onNavigate('new-arrivals')} 
          className="flex items-center text-stone-500 dark:text-stone-400 hover:text-terracotta dark:hover:text-terracotta mb-8 transition-colors text-sm font-medium"
        >
          <ArrowLeft size={16} className="mr-2" /> Continue Shopping
        </button>
        
        <h1 className="text-3xl md:text-4xl font-serif font-bold text-stone-900 dark:text-stone-100 mb-10">Shopping Cart</h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Cart Items List */}
          <div className="lg:col-span-8">
            <div className="bg-white dark:bg-stone-900 shadow-sm border border-stone-200 dark:border-stone-800 rounded-3xl overflow-hidden">
              <div className="hidden md:grid grid-cols-12 gap-4 p-6 border-b border-stone-100 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                <div className="col-span-6">Product</div>
                <div className="col-span-2 text-center">Price</div>
                <div className="col-span-2 text-center">Quantity</div>
                <div className="col-span-2 text-right">Total</div>
              </div>

              {items.map((item) => (
                <div key={item.uniqueId} className="p-6 border-b border-stone-100 dark:border-stone-800 last:border-0 hover:bg-stone-50/30 dark:hover:bg-stone-800/30 transition-colors">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                    
                    {/* Product Info */}
                    <div className="col-span-6 flex gap-4">
                      <div 
                        className="w-20 h-24 flex-shrink-0 bg-stone-200 dark:bg-stone-800 overflow-hidden rounded-2xl cursor-pointer shadow-sm"
                        onClick={() => onProductClick(item.product)}
                      >
                        <img 
                          src={item.product.image} 
                          alt={item.product.title} 
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex flex-col justify-between py-1">
                        <div>
                          <h3 
                            className="font-bold text-stone-900 dark:text-stone-100 text-lg hover:text-terracotta cursor-pointer transition-colors" 
                            onClick={() => onProductClick(item.product)}
                          >
                            {item.product.title}
                          </h3>
                          <p className="text-sm text-stone-500 dark:text-stone-400">{item.product.category}</p>
                          <div className="flex items-center mt-1">
                             <span className="text-xs text-stone-500 dark:text-stone-400 uppercase font-bold tracking-wide mr-2">Size:</span>
                             <span className="text-xs bg-stone-100 dark:bg-stone-800 px-2 py-0.5 rounded-full font-bold text-stone-700 dark:text-stone-300">{item.selectedSize}</span>
                          </div>
                        </div>
                        <button 
                          onClick={() => onRemoveItem(item.uniqueId)}
                          className="text-stone-400 hover:text-red-500 text-xs font-medium flex items-center mt-3 w-max transition-colors bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 px-2 py-1 rounded-lg hover:border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20"
                        >
                          <Trash2 size={12} className="mr-1" /> Remove
                        </button>
                      </div>
                    </div>

                    {/* Price (Desktop) */}
                    <div className="hidden md:block col-span-2 text-center text-stone-600 dark:text-stone-300 font-medium">
                      ${item.product.price.toFixed(2)}
                    </div>

                    {/* Quantity Control */}
                    <div className="col-span-12 md:col-span-2 flex justify-start md:justify-center items-center">
                      <div className="flex items-center border border-stone-200 dark:border-stone-700 rounded-full bg-white dark:bg-stone-800 shadow-sm">
                        <button 
                          onClick={() => onUpdateQuantity(item.uniqueId, -1)}
                          className="p-2 hover:bg-stone-50 dark:hover:bg-stone-700 text-stone-600 dark:text-stone-300 transition-colors rounded-l-full"
                          disabled={item.quantity <= 1}
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-8 text-center text-sm font-bold text-stone-900 dark:text-stone-100">{item.quantity}</span>
                        <button 
                          onClick={() => onUpdateQuantity(item.uniqueId, 1)}
                          className="p-2 hover:bg-stone-50 dark:hover:bg-stone-700 text-stone-600 dark:text-stone-300 transition-colors rounded-r-full"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>

                    {/* Total (Desktop) */}
                    <div className="hidden md:block col-span-2 text-right font-bold text-stone-900 dark:text-stone-100 text-lg">
                      ${(item.product.price * item.quantity).toFixed(2)}
                    </div>
                    
                    {/* Mobile View Adjustment */}
                    <div className="md:hidden flex justify-between items-center mt-2 pt-2 border-t border-dashed border-stone-200 dark:border-stone-800 w-full col-span-12">
                       <span className="text-sm font-medium text-stone-500 dark:text-stone-400">Subtotal:</span>
                       <span className="font-bold text-stone-900 dark:text-stone-100 text-lg">${(item.product.price * item.quantity).toFixed(2)}</span>
                    </div>

                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-4">
            <div className="bg-white dark:bg-stone-900 p-8 shadow-xl border border-stone-100 dark:border-stone-800 rounded-3xl sticky top-24">
              <h2 className="text-xl font-serif font-bold text-stone-900 dark:text-stone-100 mb-6 pb-4 border-b border-stone-100 dark:border-stone-800">Order Summary</h2>
              
              <div className="space-y-4 mb-8">
                <div className="flex justify-between text-stone-600 dark:text-stone-400">
                  <span>Subtotal</span>
                  <span className="font-medium">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-stone-600 dark:text-stone-400">
                  <span>Estimated Tax (8%)</span>
                  <span className="font-medium">${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-stone-600 dark:text-stone-400">
                  <span>Shipping</span>
                  <span className="text-terracotta font-bold">Free</span>
                </div>
              </div>
              
              <div className="flex justify-between items-center pt-6 border-t border-stone-100 dark:border-stone-800 mb-8 bg-stone-50 dark:bg-stone-800 -mx-8 px-8 py-6 mt-6">
                <span className="text-lg font-bold text-stone-900 dark:text-stone-100">Total</span>
                <span className="text-3xl font-bold text-stone-900 dark:text-stone-100">${total.toFixed(2)}</span>
              </div>
              
              <button 
                onClick={handleCheckout}
                className="w-full bg-terracotta text-white py-4 font-bold uppercase tracking-wider hover:bg-stone-900 dark:hover:bg-stone-100 dark:hover:text-stone-900 transition-colors shadow-lg flex justify-center items-center group rounded-full"
              >
                Checkout <ArrowRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
              </button>
              
              <div className="mt-6 text-center">
                <p className="text-xs text-stone-400">Secure Checkout - SSL Encrypted</p>
                <div className="flex justify-center gap-2 mt-3 opacity-50 grayscale">
                   <div className="w-10 h-6 bg-stone-200 dark:bg-stone-700 rounded-md"></div>
                   <div className="w-10 h-6 bg-stone-200 dark:bg-stone-700 rounded-md"></div>
                   <div className="w-10 h-6 bg-stone-200 dark:bg-stone-700 rounded-md"></div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default Cart;