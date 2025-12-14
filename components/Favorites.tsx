import React from 'react';
import { Product } from '../types';
import { Heart, ShoppingBag, ArrowRight } from 'lucide-react';

interface FavoritesProps {
  products: Product[];
  favoriteIds: string[];
  onProductClick: (product: Product) => void;
  onRemoveFavorite: (id: string) => void;
  onNavigate: (view: string) => void;
}

const Favorites: React.FC<FavoritesProps> = ({ products, favoriteIds, onProductClick, onRemoveFavorite, onNavigate }) => {
  const favoriteProducts = products.filter(p => favoriteIds.includes(p.id));

  if (favoriteProducts.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-stone-50 dark:bg-stone-950 px-4 text-center">
        <div className="w-20 h-20 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mb-6 text-red-300 dark:text-red-400 animate-in fade-in zoom-in duration-300">
          <Heart size={40} fill="currentColor" />
        </div>
        <h2 className="text-3xl font-serif font-bold text-stone-900 dark:text-white mb-4">Your Wishlist is Empty</h2>
        <p className="text-stone-500 dark:text-stone-400 mb-8 max-w-md">Save items you love to your wishlist so you can easily find them later.</p>
        <button 
          onClick={() => onNavigate('new-arrivals')}
          className="bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 px-10 py-4 font-bold uppercase tracking-wider hover:bg-terracotta dark:hover:bg-stone-300 transition-colors shadow-lg rounded-full"
        >
          Explore Collections
        </button>
      </div>
    );
  }

  return (
    <section className="bg-white dark:bg-stone-950 min-h-screen py-12 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl md:text-4xl font-serif font-bold text-stone-900 dark:text-white mb-10">My Wishlist</h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
          {favoriteProducts.map((product) => (
            <div key={product.id} className="group flex flex-col relative">
              {/* Image Container */}
              <div 
                className="relative aspect-[3/4] overflow-hidden bg-stone-100 dark:bg-stone-800 mb-4 cursor-pointer rounded-3xl shadow-sm"
                onClick={() => onProductClick(product)}
              >
                <img 
                  src={product.image} 
                  alt={product.title} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                
                {/* Remove Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveFavorite(product.id);
                  }}
                  className="absolute top-3 right-3 p-2.5 bg-white/90 dark:bg-stone-900/90 backdrop-blur-sm rounded-full text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors shadow-sm z-10"
                  title="Remove from Wishlist"
                >
                  <Heart size={18} fill="currentColor" />
                </button>
              </div>

              {/* Content */}
              <div className="flex-1 flex flex-col px-2">
                <div className="flex justify-between items-start mb-1">
                  <h3 
                    className="text-lg font-medium text-stone-900 dark:text-stone-100 cursor-pointer hover:text-terracotta dark:hover:text-terracotta transition-colors"
                    onClick={() => onProductClick(product)}
                  >
                    {product.title}
                  </h3>
                  <span className="text-stone-900 dark:text-stone-100 font-semibold">${product.price.toFixed(2)}</span>
                </div>
                <p className="text-sm text-stone-500 dark:text-stone-400 mb-4">{product.category}</p>
                
                <button 
                  onClick={() => onProductClick(product)}
                  className="mt-auto w-full border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-white py-3 text-sm font-bold uppercase tracking-wider hover:bg-stone-900 hover:text-white dark:hover:bg-stone-100 dark:hover:text-stone-900 transition-all duration-300 flex items-center justify-center gap-2 rounded-xl"
                >
                  View Details <ArrowRight size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Favorites;