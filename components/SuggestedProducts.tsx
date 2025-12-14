import React, { useState } from 'react';
import { Product } from '../types';
import { ArrowRight, Minus, Plus, ShoppingBag, AlertCircle } from 'lucide-react';
import Modal from './Modal';

interface SuggestedProductsProps {
  products: Product[];
  onProductClick: (product: Product) => void;
  onAddToCart: (product: Product, quantity: number, size: string) => void;
  onNavigate: (view: string) => void;
}

const SuggestedProducts: React.FC<SuggestedProductsProps> = ({ products, onProductClick, onAddToCart, onNavigate }) => {
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [showSizeError, setShowSizeError] = useState(false);

  const openQuickView = (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    setQuickViewProduct(product);
    setIsQuickViewOpen(true);
    setSelectedSize(null);
    setQuantity(1);
    setShowSizeError(false);
  };

  const closeQuickView = () => {
    setIsQuickViewOpen(false);
    // Note: We don't nullify quickViewProduct immediately to allow exit animation to play with content
  };

  const handleQuickAdd = () => {
    if (!selectedSize) {
      setShowSizeError(true);
      return;
    }
    if (quickViewProduct) {
      onAddToCart(quickViewProduct, quantity, selectedSize);
      closeQuickView();
    }
  };

  return (
    <section className="py-16 md:py-24 bg-white dark:bg-stone-950 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-2xl md:text-3xl font-serif font-bold text-stone-900 dark:text-white mb-2">Complete the Look</h2>
            <p className="text-stone-500 dark:text-stone-400">Curated pieces that pair perfectly.</p>
          </div>
          <button 
            onClick={() => onNavigate('collections')}
            className="hidden sm:flex items-center text-terracotta font-medium hover:text-stone-600 dark:hover:text-stone-300 transition-colors group"
          >
            View Collection <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" size={18} />
          </button>
        </div>

        {/* Responsive Carousel: Horizontal scroll on mobile, grid on desktop */}
        <div className="flex overflow-x-auto pb-6 snap-x snap-mandatory gap-6 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:overflow-visible sm:pb-0 scrollbar-hide">
          {products.map((product) => (
            <div 
              key={product.id} 
              className="min-w-[280px] snap-center sm:min-w-0 group cursor-pointer"
              onClick={() => onProductClick(product)}
            >
              <div className="aspect-[3/4] w-full overflow-hidden bg-stone-100 dark:bg-stone-800 mb-4 relative rounded-2xl shadow-sm">
                 <img 
                  src={product.image} 
                  alt={product.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="hidden lg:flex absolute inset-x-0 bottom-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 justify-center">
                  <button 
                    onClick={(e) => openQuickView(product, e)}
                    className="bg-white/95 dark:bg-stone-900/95 backdrop-blur-sm text-stone-900 dark:text-white text-sm font-bold py-3 px-6 shadow-lg hover:bg-stone-900 hover:text-white dark:hover:bg-white dark:hover:text-stone-900 transition-colors w-full rounded-xl uppercase tracking-wider"
                  >
                    Quick View
                  </button>
                </div>
              </div>
              <div className="px-1">
                <h3 className="text-lg font-medium text-stone-900 dark:text-stone-100 group-hover:text-terracotta transition-colors">{product.title}</h3>
                <p className="text-stone-500 dark:text-stone-400 text-sm mt-1 mb-2">{product.category}</p>
                <p className="text-stone-900 dark:text-stone-100 font-semibold">${product.price.toFixed(2)}</p>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-6 sm:hidden flex justify-center">
           <button 
            onClick={() => onNavigate('collections')}
            className="flex items-center text-terracotta font-medium hover:text-stone-600 dark:hover:text-stone-300 transition-colors"
           >
            View Collection <ArrowRight className="ml-2" size={18} />
          </button>
        </div>
      </div>

      {/* Quick View Modal */}
      <Modal 
        isOpen={isQuickViewOpen} 
        onClose={closeQuickView} 
        title="Quick View" 
        maxWidth="max-w-4xl"
        animationType="scale"
      >
        {quickViewProduct && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-stone-100 dark:bg-stone-800">
              <img src={quickViewProduct.image} alt={quickViewProduct.title} className="w-full h-full object-cover" />
            </div>
            
            <div className="flex flex-col">
              <div className="mb-6">
                <span className="text-terracotta text-xs font-bold uppercase tracking-wider">{quickViewProduct.category}</span>
                <h2 className="text-2xl font-serif font-bold text-stone-900 dark:text-white mt-1 mb-2">{quickViewProduct.title}</h2>
                <p className="text-xl font-medium text-stone-900 dark:text-stone-100">${quickViewProduct.price.toFixed(2)}</p>
              </div>
              
              <p className="text-stone-600 dark:text-stone-300 mb-8 leading-relaxed text-sm">{quickViewProduct.description}</p>
              
              {/* Size Selector */}
              <div className="mb-6">
                 <div className="flex justify-between items-center mb-2">
                    <span className={`text-sm font-bold uppercase tracking-wide ${showSizeError ? 'text-red-600 dark:text-red-400' : 'text-stone-900 dark:text-stone-100'}`}>Select Size</span>
                    {showSizeError && (
                      <span className="text-xs text-red-500 dark:text-red-400 font-medium flex items-center animate-pulse">
                        <AlertCircle size={12} className="mr-1" /> Required
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {quickViewProduct.sizes.map((size) => (
                      <button
                        key={size}
                        onClick={() => {
                          setSelectedSize(size);
                          setShowSizeError(false);
                        }}
                        className={`w-10 h-10 flex items-center justify-center border text-xs font-bold transition-all duration-200 rounded-lg
                          ${selectedSize === size 
                            ? 'border-terracotta bg-terracotta text-white shadow-md' 
                            : 'border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-200 hover:border-terracotta dark:hover:border-terracotta'
                          }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
              </div>

              {/* Quantity */}
              <div className="flex items-center gap-4 mb-8">
                 <div className="flex items-center border border-stone-200 dark:border-stone-700 rounded-full bg-white dark:bg-stone-900">
                    <button 
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-3 hover:bg-stone-50 dark:hover:bg-stone-800 text-stone-600 dark:text-stone-300 transition-colors rounded-l-full"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-8 text-center text-sm font-bold text-stone-900 dark:text-stone-100">{quantity}</span>
                    <button 
                      onClick={() => setQuantity(quantity + 1)}
                      className="p-3 hover:bg-stone-50 dark:hover:bg-stone-800 text-stone-600 dark:text-stone-300 transition-colors rounded-r-full"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
              </div>

              <button 
                onClick={handleQuickAdd}
                className="w-full bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 py-4 font-bold uppercase tracking-wider hover:bg-terracotta dark:hover:bg-stone-300 transition-colors shadow-lg rounded-xl flex items-center justify-center gap-2"
              >
                <ShoppingBag size={18} /> Add to Cart - ${(quickViewProduct.price * quantity).toFixed(2)}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
};

export default SuggestedProducts;