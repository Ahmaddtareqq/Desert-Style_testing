
import React from 'react';
import { ShoppingBag, Heart, Link as LinkIcon, Ruler } from 'lucide-react';
import { Product } from '../types';

interface StickyActionBarProps {
  product: Product;
  isVisible: boolean;
  onAddToCart: () => void;
  onToggleFavorite: () => void;
  isFavorite: boolean;
  onCopyLink: () => void;
  onSizeGuide: () => void;
}

const StickyActionBar: React.FC<StickyActionBarProps> = ({ 
  product, 
  isVisible, 
  onAddToCart, 
  onToggleFavorite, 
  isFavorite,
  onCopyLink,
  onSizeGuide
}) => {
  return (
    <div 
      className={`fixed bottom-0 left-0 right-0 z-40 bg-white/90 dark:bg-stone-900/90 backdrop-blur-md border-t border-stone-200 dark:border-stone-800 shadow-xl transition-transform duration-300 transform ${isVisible ? 'translate-y-0' : 'translate-y-full'}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
        
        {/* Product Info (Desktop only) */}
        <div className="hidden sm:flex items-center gap-4 flex-1 min-w-0">
          <div className="w-12 h-12 rounded-lg overflow-hidden bg-stone-100 dark:bg-stone-800 flex-shrink-0">
            <img src={product.image} alt={product.title} className="w-full h-full object-cover" />
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-stone-900 dark:text-white text-sm truncate">{product.title}</h3>
            <p className="text-stone-500 dark:text-stone-400 text-xs">${product.price.toFixed(2)}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          <div className="flex gap-2">
             <button 
              onClick={onToggleFavorite}
              className={`p-3 rounded-full border transition-colors ${isFavorite ? 'border-red-200 bg-red-50 text-red-500 dark:border-red-900/30 dark:bg-red-900/20' : 'border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-600 dark:text-stone-300'}`}
              aria-label="Add to Favorites"
            >
              <Heart size={20} fill={isFavorite ? "currentColor" : "none"} />
            </button>
            <button 
              onClick={onSizeGuide}
              className="p-3 rounded-full border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-600 dark:text-stone-300 transition-colors hidden sm:block"
              aria-label="Size Guide"
            >
              <Ruler size={20} />
            </button>
            <button 
              onClick={onCopyLink}
              className="p-3 rounded-full border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-600 dark:text-stone-300 transition-colors"
              title="Copy Link"
              aria-label="Copy Link"
            >
              <LinkIcon size={20} />
            </button>
          </div>

          <button 
            onClick={onAddToCart}
            className="flex-1 sm:flex-none bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 font-bold py-3 px-8 rounded-full uppercase text-sm tracking-wider hover:bg-terracotta dark:hover:bg-stone-300 transition-colors shadow-lg flex items-center justify-center gap-2"
          >
            <ShoppingBag size={18} /> Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
};

export default StickyActionBar;
