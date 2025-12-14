import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Product } from '../types';
import { ShoppingBag, Heart, SlidersHorizontal, AlertCircle, X, Loader2, Link as LinkIcon } from 'lucide-react';
import Reveal from './Reveal';
import ProductFilters from './ProductFilters';
import ShareModal from './ShareModal';

interface ProductGridProps {
  products: Product[];
  onNavigate: (view: string) => void;
  onProductClick: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  title?: string;
  subtitle?: string;
  description?: string;
  onToggleFavorite: (id: string) => void;
  favoriteIds: string[];
}

const ITEMS_PER_LOAD = 12;

interface FilterState {
  categories: string[];
  priceRange: { min: number | ''; max: number | '' };
  colors: string[];
  sizes: string[];
  materials: string[];
  inStockOnly: boolean;
}

const ProductGrid: React.FC<ProductGridProps> = ({ 
  products, 
  onNavigate, 
  onProductClick, 
  onAddToCart,
  title = "New Arrivals",
  subtitle = "Latest Drops",
  description = "Explore our latest collection inspired by the shifting sands and twilight hues of the desert.",
  onToggleFavorite,
  favoriteIds
}) => {
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_LOAD);
  const [loadingMore, setLoadingMore] = useState(false);
  
  // Share State
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [productToShare, setProductToShare] = useState<Product | null>(null);

  // Initialize filter visibility from local storage
  const [showFilters, setShowFilters] = useState(() => {
    try {
      const saved = localStorage.getItem('desert_style_filters_open');
      return saved !== null ? JSON.parse(saved) : false;
    } catch (e) {
      return false;
    }
  });
  
  const [filters, setFilters] = useState<FilterState>({
    categories: [],
    priceRange: { min: '', max: '' },
    colors: [],
    sizes: [],
    materials: [],
    inStockOnly: false
  });

  const observer = useRef<IntersectionObserver | null>(null);
  
  const lastElementRef = useCallback((node: HTMLDivElement) => {
    if (loadingMore) return;
    if (observer.current) observer.current.disconnect();
    
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        setLoadingMore(true);
        setTimeout(() => {
          setVisibleCount(prev => prev + ITEMS_PER_LOAD);
          setLoadingMore(false);
        }, 800); 
      }
    });
    
    if (node) observer.current.observe(node);
  }, [loadingMore]);

  useEffect(() => {
    localStorage.setItem('desert_style_filters_open', JSON.stringify(showFilters));
  }, [showFilters]);

  useEffect(() => {
    setVisibleCount(ITEMS_PER_LOAD);
  }, [products, filters]);

  const { availableCategories, availableColors, availableMaterials, availableSizes, minPrice, maxPrice } = useMemo(() => {
    const categories = new Set<string>();
    const colors = new Set<string>();
    const materials = new Set<string>();
    const sizes = new Set<string>();
    let min = Infinity;
    let max = -Infinity;

    products.forEach(p => {
      categories.add(p.category);
      if (p.color) colors.add(p.color);
      if (p.material) materials.add(p.material);
      p.sizes.forEach(s => sizes.add(s));
      if (p.price < min) min = p.price;
      if (p.price > max) max = p.price;
    });

    return {
      availableCategories: Array.from(categories).sort(),
      availableColors: Array.from(colors).sort(),
      availableMaterials: Array.from(materials).sort(),
      availableSizes: Array.from(sizes), 
      minPrice: min === Infinity ? 0 : min,
      maxPrice: max === -Infinity ? 1000 : max
    };
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      if (filters.categories.length > 0 && !filters.categories.includes(product.category)) return false;
      if (filters.priceRange.min !== '' && product.price < filters.priceRange.min) return false;
      if (filters.priceRange.max !== '' && product.price > filters.priceRange.max) return false;
      if (filters.colors.length > 0 && (!product.color || !filters.colors.includes(product.color))) return false;
      if (filters.materials.length > 0 && (!product.material || !filters.materials.includes(product.material))) return false;
      if (filters.sizes.length > 0 && !product.sizes.some(s => filters.sizes.includes(s))) return false;
      if (filters.inStockOnly && product.stock <= 0) return false;
      return true;
    });
  }, [products, filters]);

  const currentProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;

  const activeFiltersCount = 
    filters.categories.length + 
    filters.colors.length + 
    filters.materials.length + 
    filters.sizes.length + 
    (filters.priceRange.min !== '' || filters.priceRange.max !== '' ? 1 : 0) +
    (filters.inStockOnly ? 1 : 0);

  const handleShareClick = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    setProductToShare(product);
    setIsShareModalOpen(true);
  };

  return (
    <section className="py-12 bg-white dark:bg-stone-950 min-h-screen transition-colors duration-300">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        
        <Reveal>
          <div className="text-center mb-12">
            <span className="text-terracotta font-semibold tracking-widest uppercase text-sm">{subtitle}</span>
            <h1 className="text-3xl md:text-5xl font-serif font-bold text-stone-900 dark:text-stone-100 mt-2 mb-4">{title}</h1>
            <p className="text-stone-500 dark:text-stone-400 max-w-2xl mx-auto text-lg font-light">
              {description}
            </p>
          </div>
        </Reveal>

        <div className="flex flex-col lg:flex-row justify-between items-center mb-6 gap-4 sticky lg:static top-20 z-30 bg-white/95 dark:bg-stone-950/95 lg:bg-transparent backdrop-blur-md lg:backdrop-blur-none py-4 lg:py-0 -mx-4 px-4 lg:mx-0 lg:px-0 border-b lg:border-none border-stone-100 dark:border-stone-800">
          
          <button 
            onClick={() => setIsMobileFilterOpen(true)}
            className="lg:hidden flex items-center gap-2 font-bold text-stone-900 dark:text-white text-sm uppercase tracking-wide bg-stone-100 dark:bg-stone-900 px-4 py-2.5 rounded-full w-full justify-center sm:w-auto"
          >
            <SlidersHorizontal size={18} />
            Filters
            {activeFiltersCount > 0 && (
              <span className="bg-terracotta text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center ml-1">
                {activeFiltersCount}
              </span>
            )}
          </button>

          <button 
            onClick={() => setShowFilters(!showFilters)}
            className="hidden lg:flex items-center gap-2 font-bold text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white transition-colors text-sm uppercase tracking-wider group"
            aria-expanded={showFilters}
            aria-controls="desktop-filters"
          >
            {showFilters ? <X size={20} className="group-hover:rotate-90 transition-transform" /> : <SlidersHorizontal size={20} />}
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </button>

          <span className="text-sm text-stone-500 dark:text-stone-400 font-medium">
            Showing {currentProducts.length} of {filteredProducts.length} results
          </span>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 relative items-start">
          
          <div 
            id="desktop-filters"
            className={`transition-all duration-500 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] ${
              showFilters 
                ? 'lg:w-[280px] lg:opacity-100 lg:translate-x-0' 
                : 'lg:w-0 lg:opacity-0 lg:-translate-x-10 lg:overflow-hidden'
            }`}
          >
            <div className={`${showFilters ? 'lg:w-[280px]' : 'lg:w-[280px]'} lg:sticky lg:top-24`}>
              <ProductFilters 
                filters={filters}
                onFilterChange={setFilters}
                availableCategories={availableCategories}
                availableColors={availableColors}
                availableMaterials={availableMaterials}
                availableSizes={availableSizes}
                minPrice={minPrice}
                maxPrice={maxPrice}
                isOpen={isMobileFilterOpen}
                onClose={() => setIsMobileFilterOpen(false)}
              />
            </div>
          </div>

          <div className="flex-1 w-full min-w-0">
             {currentProducts.length > 0 ? (
               <div className={`grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-10 transition-all duration-500 ${
                 showFilters ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
               }`}>
                {currentProducts.map((product, index) => {
                  const isFavorite = favoriteIds.includes(product.id);
                  const isLast = index === currentProducts.length - 1;
                  
                  return (
                    <div 
                      key={product.id} 
                      ref={isLast && hasMore ? lastElementRef : null}
                      className="animate-in fade-in"
                    >
                      <Reveal delay={0} direction='none'>
                        <div className="group flex flex-col relative h-full">
                          <div 
                            className="relative aspect-[3/4] overflow-hidden bg-stone-100 dark:bg-stone-800 mb-4 cursor-pointer rounded-3xl shadow-sm hover:shadow-md transition-all duration-500"
                            onClick={() => onProductClick(product)}
                          >
                            <img 
                              src={product.image} 
                              alt={product.title} 
                              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                            <div className="absolute top-3 left-3 flex flex-col gap-1">
                              {product.stock <= 5 && product.stock > 0 && (
                                <span className="bg-terracotta/90 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-1 uppercase tracking-wider rounded-full w-fit shadow-sm">
                                  Low Stock
                                </span>
                              )}
                              {product.stock === 0 && (
                                 <span className="bg-stone-800/90 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-1 uppercase tracking-wider rounded-full w-fit shadow-sm">
                                  Sold Out
                                </span>
                              )}
                            </div>
                            
                            {/* Copy Link / Share Button - Updated Icon */}
                            <button
                              onClick={(e) => handleShareClick(e, product)}
                              className="absolute top-3 right-12 p-2.5 rounded-full shadow-sm transition-all duration-200 z-10 bg-white/90 dark:bg-stone-900/90 text-stone-400 hover:text-stone-900 dark:hover:text-white hover:bg-white dark:hover:bg-stone-800 opacity-0 group-hover:opacity-100"
                              title="Copy Link & Share"
                            >
                              <LinkIcon size={16} />
                            </button>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleFavorite(product.id);
                              }}
                              className={`absolute top-3 right-3 p-2.5 rounded-full shadow-sm transition-all duration-200 z-10 ${isFavorite ? 'bg-red-50 text-red-500' : 'bg-white/90 dark:bg-stone-900/90 text-stone-400 hover:text-red-500 hover:bg-white dark:hover:bg-stone-800'}`}
                            >
                              <Heart size={16} fill={isFavorite ? "currentColor" : "none"} />
                            </button>
                          </div>

                          <div className="flex-1 flex flex-col px-1">
                            <div className="flex justify-between items-start mb-1">
                              <h3 
                                className="text-base font-bold text-stone-900 dark:text-stone-100 cursor-pointer hover:text-terracotta dark:hover:text-terracotta transition-colors line-clamp-1"
                                onClick={() => onProductClick(product)}
                              >
                                {product.title}
                              </h3>
                              <span className="text-stone-900 dark:text-stone-100 font-bold text-sm">${product.price.toFixed(2)}</span>
                            </div>
                            
                            <div className="text-xs text-stone-500 dark:text-stone-400 mb-2 flex flex-wrap items-center gap-2">
                               <span className="bg-stone-100 dark:bg-stone-800 px-2 py-0.5 rounded text-stone-600 dark:text-stone-300 font-medium">{product.category}</span>
                               {product.color && <span>{product.color}</span>}
                            </div>
                            
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                onAddToCart(product);
                              }}
                              disabled={product.stock === 0}
                              className="mt-auto w-full border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-white py-2.5 text-xs font-bold uppercase tracking-wider hover:bg-stone-900 hover:text-white hover:border-stone-900 dark:hover:bg-white dark:hover:text-stone-900 transition-all duration-300 flex items-center justify-center gap-2 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white dark:disabled:hover:bg-stone-900 disabled:hover:text-stone-900"
                            >
                              <ShoppingBag size={14} /> {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                            </button>
                          </div>
                        </div>
                      </Reveal>
                    </div>
                  );
                })}
              </div>
             ) : (
                <div className="flex flex-col items-center justify-center py-20 bg-stone-50 dark:bg-stone-900/30 rounded-3xl border border-dashed border-stone-200 dark:border-stone-800">
                  <div className="w-16 h-16 bg-stone-100 dark:bg-stone-800 rounded-full flex items-center justify-center mb-4 text-stone-400">
                    <AlertCircle size={32} />
                  </div>
                  <h3 className="text-xl font-bold text-stone-900 dark:text-white mb-2">No products found</h3>
                  <p className="text-stone-500 dark:text-stone-400 max-w-xs text-center mb-6">
                    Try adjusting your filters or search criteria to find what you're looking for.
                  </p>
                  <button 
                    onClick={() => setFilters({
                      categories: [],
                      priceRange: { min: '', max: '' },
                      colors: [],
                      sizes: [],
                      materials: [],
                      inStockOnly: false
                    })}
                    className="text-terracotta font-bold text-sm hover:underline"
                  >
                    Clear all filters
                  </button>
                </div>
             )}
            
            {loadingMore && (
              <div className="py-12 flex justify-center">
                <Loader2 className="animate-spin text-terracotta" size={32} />
              </div>
            )}
            
            {!hasMore && currentProducts.length > 0 && (
              <div className="py-12 text-center text-stone-400 text-sm">
                You've reached the end of the collection.
              </div>
            )}
          </div>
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

export default ProductGrid;