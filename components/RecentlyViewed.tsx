
import React, { useState } from 'react';
import { Product } from '../types';
import { Link as LinkIcon } from 'lucide-react';
import ShareModal from './ShareModal';

interface RecentlyViewedProps {
  products: Product[];
  onProductClick: (product: Product) => void;
}

const RecentlyViewed: React.FC<RecentlyViewedProps> = ({ products, onProductClick }) => {
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [productToShare, setProductToShare] = useState<Product | null>(null);

  const handleShareClick = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    setProductToShare(product);
    setIsShareModalOpen(true);
  };

  if (products.length === 0) return null;

  return (
    <section className="py-12 border-t border-stone-100 dark:border-stone-800 bg-stone-50 dark:bg-stone-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-xl font-serif font-bold text-stone-900 dark:text-white mb-6">Recently Viewed</h2>
        
        <div className="flex overflow-x-auto pb-6 gap-6 snap-x snap-mandatory scrollbar-hide">
          {products.map((product) => (
            <div 
              key={product.id} 
              className="min-w-[160px] sm:min-w-[200px] snap-center group cursor-pointer relative"
              onClick={() => onProductClick(product)}
            >
              <div className="aspect-[3/4] w-full overflow-hidden bg-stone-200 dark:bg-stone-800 mb-3 relative rounded-xl shadow-sm">
                 <img 
                  src={product.image} 
                  alt={product.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                
                {/* Share Button Overlay - Changed to Link Icon per request for 'Copy Link' feel, but opens Modal */}
                <button
                  onClick={(e) => handleShareClick(e, product)}
                  className="absolute top-2 right-2 p-2 bg-white/80 dark:bg-stone-900/80 backdrop-blur-sm rounded-full text-stone-600 dark:text-stone-300 opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white dark:hover:bg-stone-800 hover:text-terracotta shadow-sm focus:opacity-100 translate-y-2 group-hover:translate-y-0"
                  title="Copy Link & Share"
                  aria-label="Share product"
                >
                  <LinkIcon size={16} />
                </button>
              </div>
              <div className="px-1">
                <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 group-hover:text-terracotta transition-colors truncate">{product.title}</h3>
                <p className="text-stone-500 dark:text-stone-400 text-xs font-medium">${product.price.toFixed(2)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <ShareModal 
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        product={productToShare}
      />
    </section>
  );
};

export default RecentlyViewed;
    