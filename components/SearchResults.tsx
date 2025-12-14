import React from 'react';
import { Product } from '../types';
import { ShoppingBag, ArrowRight } from 'lucide-react';

interface SearchResultsProps {
  products: Product[];
  query: string;
  onNavigate: (view: string) => void;
  onProductClick: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

const SearchResults: React.FC<SearchResultsProps> = ({ products, query, onNavigate, onProductClick, onAddToCart }) => {
  const hasResults = products.length > 0;

  return (
    <section className="py-16 bg-white dark:bg-stone-950 min-h-screen transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-12 border-b border-stone-200 dark:border-stone-800 pb-8">
          <p className="text-stone-500 dark:text-stone-400 text-sm uppercase tracking-wider mb-2">Search Results</p>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-stone-900 dark:text-white">
            {hasResults ? `Found ${products.length} results for "${query}"` : `No results found for "${query}"`}
          </h1>
        </div>

        {!hasResults ? (
          <div className="py-12 flex flex-col items-center justify-center text-center">
            <p className="text-stone-500 dark:text-stone-400 text-lg mb-8 max-w-md">
              We couldn't find any items matching your search. Try checking your spelling or browse our latest collections.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={() => onNavigate('new-arrivals')}
                className="bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 px-10 py-4 font-bold uppercase tracking-wider hover:bg-terracotta dark:hover:bg-stone-300 transition-colors shadow-lg rounded-full"
              >
                New Arrivals
              </button>
              <button 
                onClick={() => onNavigate('product')}
                className="border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-white px-10 py-4 font-bold uppercase tracking-wider hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors rounded-full"
              >
                Browse Collections
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
            {products.map((product) => (
              <div key={product.id} className="group flex flex-col">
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
                  
                  {/* Add to Cart Button */}
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddToCart(product);
                    }}
                    className="mt-auto w-full border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-white py-3 text-sm font-bold uppercase tracking-wider hover:bg-stone-900 hover:text-white dark:hover:bg-white dark:hover:text-stone-900 hover:border-stone-900 transition-all duration-300 flex items-center justify-center gap-2 rounded-xl"
                  >
                    <ShoppingBag size={16} /> Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default SearchResults;