import React, { useState, useEffect, useRef } from 'react';
import { Star, Minus, Plus, Truck, RefreshCcw, ShieldCheck, ArrowLeft, AlertCircle, Heart, ChevronLeft, ChevronRight, Image as ImageIcon, Maximize2, Ruler, BarChart2, Bell, Glasses } from 'lucide-react';
import { Product } from '../types';
import Reveal from './Reveal';
import Modal from './Modal';
import StickyActionBar from './StickyActionBar';
import ARModal from './ARModal';

interface ProductHeroProps {
  product: Product;
  onAddToCart: (quantity: number, size: string) => void;
  onBack: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onAddToCompare: (product: Product) => void;
  isCompared: boolean;
  addToHistory: (product: Product) => void;
}

const ProductHero: React.FC<ProductHeroProps> = ({ 
  product, 
  onAddToCart, 
  onBack, 
  isFavorite, 
  onToggleFavorite,
  onAddToCompare,
  isCompared,
  addToHistory
}) => {
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0); 
  const [showSizeError, setShowSizeError] = useState(false);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  
  // AR State
  const [isAROpen, setIsAROpen] = useState(false);

  // Notifications State
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null);
  
  // Image Interaction State
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
  const [imageError, setImageError] = useState(false);

  // Sticky Bar State
  const [showStickyBar, setShowStickyBar] = useState(false);
  const addToCartBtnRef = useRef<HTMLButtonElement>(null);

  // Swipe Refs
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  // Derive images array, fallback to single image if array is missing or empty
  const images = product.images && product.images.length > 0 
    ? product.images 
    : [product.image];

  // Track history
  useEffect(() => {
    addToHistory(product);
  }, [product.id]);

  // Reset state when the product changes
  useEffect(() => {
    setSelectedSize(null);
    setQuantity(1);
    setActiveImageIndex(0);
    setShowSizeError(false);
    setImageError(false);
  }, [product.id]);

  // Scroll detection for Sticky Bar
  useEffect(() => {
    const handleScroll = () => {
      if (addToCartBtnRef.current) {
        const rect = addToCartBtnRef.current.getBoundingClientRect();
        // Show sticky bar when the main button scrolls out of view (top < 0)
        setShowStickyBar(rect.bottom < 0);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Clear notification timer
  useEffect(() => {
    if (notificationMsg) {
      const timer = setTimeout(() => setNotificationMsg(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notificationMsg]);

  const handleAddToCart = () => {
    if (!selectedSize) {
      setShowSizeError(true);
      return;
    }
    onAddToCart(quantity, selectedSize);
  };

  const handleSizeSelect = (size: string) => {
    setSelectedSize(size);
    setShowSizeError(false);
  };

  const handleNotifyMe = () => {
    setNotificationMsg("You'll be notified when this item is back in stock!");
  };

  const handlePriceAlert = () => {
    setNotificationMsg("Price alert set! We'll email you if the price drops.");
  };

  const handleCopyLink = () => {
    const url = `${window.location.origin}?product=${product.id}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => {
        setNotificationMsg("Product link copied! Share it anywhere.");
      }).catch(() => {
        setNotificationMsg("Failed to copy link. Please try manually.");
      });
    } else {
        setNotificationMsg("Clipboard unavailable.");
    }
  };

  const handleScrollToReviews = () => {
    const reviewsSection = document.getElementById('reviews-section');
    if (reviewsSection) {
      reviewsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      setNotificationMsg("Reviews are currently unavailable.");
    }
  };

  // Image Navigation
  const nextImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveImageIndex((prev) => (prev + 1) % images.length);
    setImageError(false);
  };

  const prevImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
    setImageError(false);
  };

  // Zoom Logic
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (imageError) return;
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomPosition({ x, y });
    setIsZoomed(true);
  };

  const handleMouseLeave = () => {
    setIsZoomed(false);
  };

  // Swipe Logic
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const diff = touchStartX.current - touchEndX.current;
    const threshold = 50;

    if (diff > threshold) {
      nextImage();
    } else if (diff < -threshold) {
      prevImage();
    }
    touchStartX.current = 0;
    touchEndX.current = 0;
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative">
      {/* Toast Notification */}
      {notificationMsg && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[60] bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 px-6 py-3 rounded-full shadow-xl animate-fade-in flex items-center gap-2">
          <Bell size={16} />
          <span className="text-sm font-medium">{notificationMsg}</span>
        </div>
      )}

      {/* Back Button */}
      <button 
        onClick={onBack}
        className="flex items-center text-stone-500 dark:text-stone-400 hover:text-terracotta dark:hover:text-terracotta mb-8 transition-colors text-sm font-medium group w-fit"
      >
        <ArrowLeft size={16} className="mr-2 group-hover:-translate-x-1 transition-transform" />
        Back to Shopping
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
        
        {/* Left: Image Gallery */}
        <div className="space-y-6">
          <Reveal direction='right'>
            <div 
              className="aspect-[4/5] w-full overflow-hidden bg-stone-100 dark:bg-stone-800 rounded-3xl shadow-lg relative group select-none touch-pan-y"
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              {/* Main Image with Zoom */}
              {!imageError ? (
                <div className="w-full h-full overflow-hidden">
                  <img 
                    key={activeImageIndex} // Trigger animation on change
                    src={images[activeImageIndex]} 
                    alt={`${product.title} - View ${activeImageIndex + 1}`} 
                    className={`w-full h-full object-cover object-center transition-all duration-500 animate-fade-in cursor-zoom-in ${isZoomed ? 'scale-150' : 'scale-100'}`}
                    style={isZoomed ? { transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%` } : undefined}
                    onError={() => setImageError(true)}
                  />
                </div>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-stone-400">
                  <ImageIcon size={48} className="mb-2 opacity-50" />
                  <span className="text-sm">Image not available</span>
                  <button 
                    onClick={() => setImageError(false)}
                    className="mt-4 px-4 py-2 bg-stone-200 dark:bg-stone-700 rounded-full text-xs font-bold uppercase hover:bg-terracotta hover:text-white transition-colors"
                  >
                    Retry
                  </button>
                </div>
              )}
              
              {/* Desktop Zoom Hint */}
              <div className={`absolute bottom-6 left-6 bg-black/50 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-xs font-medium pointer-events-none transition-opacity duration-300 flex items-center gap-2 ${isZoomed ? 'opacity-0' : 'opacity-0 group-hover:opacity-100'}`}>
                <Maximize2 size={12} /> Hover to zoom
              </div>

              {/* Wishlist Button Overlay */}
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFavorite();
                }}
                className={`absolute top-5 right-5 p-3 rounded-full shadow-lg transition-all duration-300 z-10 ${isFavorite ? 'bg-red-50 text-red-500' : 'bg-white/90 dark:bg-stone-900/90 text-stone-400 hover:text-red-500 hover:bg-white dark:hover:bg-stone-800'}`}
                aria-label="Add to wishlist"
              >
                <Heart size={24} fill={isFavorite ? "currentColor" : "none"} />
              </button>

              {/* AR Button (Accessories only) */}
              {(product.category === 'Accessories' || product.category === 'Footwear') && (
                <button
                  onClick={(e) => { e.stopPropagation(); setIsAROpen(true); }}
                  className="absolute bottom-5 right-5 bg-white/90 dark:bg-stone-900/90 backdrop-blur-md text-stone-900 dark:text-white px-4 py-2 rounded-full shadow-lg flex items-center gap-2 text-xs font-bold uppercase tracking-wider hover:scale-105 transition-transform z-10"
                >
                  <Glasses size={18} /> AR Try-On
                </button>
              )}

              {/* Mobile Swipe Hints / Navigation Buttons for Desktop */}
              {images.length > 1 && (
                <>
                  <button 
                    onClick={prevImage}
                    className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/80 dark:bg-stone-900/80 backdrop-blur-sm text-stone-800 dark:text-stone-200 opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-white dark:hover:bg-stone-800 shadow-md hidden sm:flex items-center justify-center"
                    aria-label="Previous image"
                  >
                    <ChevronLeft size={24} />
                  </button>
                  <button 
                    onClick={nextImage}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/80 dark:bg-stone-900/80 backdrop-blur-sm text-stone-800 dark:text-stone-200 opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-white dark:hover:bg-stone-800 shadow-md hidden sm:flex items-center justify-center"
                    aria-label="Next image"
                  >
                    <ChevronRight size={24} />
                  </button>
                  
                  {/* Mobile Dots */}
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2 sm:hidden">
                    {images.map((_, idx) => (
                      <div 
                        key={idx} 
                        className={`w-2 h-2 rounded-full transition-all duration-300 ${idx === activeImageIndex ? 'bg-white w-4' : 'bg-white/50'}`} 
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </Reveal>
          
          {/* Thumbnails Carousel */}
          <Reveal delay={200} direction='right'>
            {images.length > 1 && (
              <div className="relative">
                <div className="flex overflow-x-auto gap-4 pb-2 snap-x snap-mandatory scrollbar-hide py-2 px-1">
                  {images.map((img, idx) => (
                    <button 
                      key={idx}
                      onClick={() => {
                        setActiveImageIndex(idx);
                        setImageError(false);
                      }}
                      className={`flex-shrink-0 w-20 h-20 sm:w-24 sm:h-24 bg-stone-100 dark:bg-stone-800 overflow-hidden rounded-2xl border-2 transition-all duration-300 snap-center relative ${activeImageIndex === idx ? 'border-terracotta ring-2 ring-terracotta/20 shadow-md scale-105 z-10' : 'border-transparent opacity-70 hover:opacity-100 hover:border-stone-300 dark:hover:border-stone-600'}`}
                    >
                      <img 
                        src={img} 
                        alt={`Thumbnail ${idx + 1}`} 
                        className="w-full h-full object-cover" 
                        loading="lazy"
                      />
                      {activeImageIndex === idx && (
                         <div className="absolute inset-0 bg-terracotta/10 pointer-events-none" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </Reveal>
        </div>

        {/* Right: Product Details */}
        <div className="flex flex-col pt-4">
          <Reveal direction='left' delay={100}>
            <div className="flex justify-between items-start mb-2">
              <span className="text-terracotta text-sm font-semibold tracking-wider uppercase bg-terracotta/10 px-3 py-1 rounded-full inline-block">{product.category}</span>
              <div className="flex gap-2">
                <button 
                  onClick={handlePriceAlert}
                  className="p-2 text-stone-400 hover:text-terracotta transition-colors rounded-full hover:bg-stone-100 dark:hover:bg-stone-800"
                  title="Notify me if price drops"
                >
                  <Bell size={18} />
                </button>
                <button 
                  onClick={() => onAddToCompare(product)}
                  className={`flex items-center gap-1 text-xs font-bold uppercase tracking-wider transition-colors px-3 py-1.5 rounded-full border ${isCompared ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 border-transparent' : 'text-stone-500 dark:text-stone-400 border-stone-200 dark:border-stone-700 hover:border-stone-400'}`}
                >
                  <BarChart2 size={14} /> {isCompared ? 'Added' : 'Compare'}
                </button>
              </div>
            </div>
            
            <h1 className="text-3xl md:text-5xl font-serif font-bold text-stone-900 dark:text-stone-100 mb-4">{product.title}</h1>
            
            <div className="flex items-center space-x-4 mb-8">
              <p className="text-3xl font-medium text-stone-900 dark:text-stone-100">${product.price.toFixed(2)}</p>
              <div className="flex items-center border-l border-stone-300 dark:border-stone-700 pl-4 space-x-2">
                <div className="flex text-amber-500">
                  <Star size={18} fill="currentColor" />
                  <Star size={18} fill="currentColor" />
                  <Star size={18} fill="currentColor" />
                  <Star size={18} fill="currentColor" />
                  <Star size={18} fill="currentColor" className="text-stone-300 dark:text-stone-600" />
                </div>
                <button 
                  onClick={handleScrollToReviews}
                  className="text-sm text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 cursor-pointer underline decoration-stone-300 dark:decoration-stone-600 underline-offset-4 bg-transparent border-none p-0"
                  aria-label="Read product reviews"
                >
                  Read Reviews
                </button>
              </div>
            </div>

            <div className="prose prose-stone dark:prose-invert text-stone-600 dark:text-stone-300 mb-10 leading-relaxed text-lg">
              <p>{product.description}</p>
            </div>
          </Reveal>

          {/* Size Selector */}
          <Reveal direction='left' delay={200}>
            <div className="mb-10">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-bold uppercase tracking-wide ${showSizeError ? 'text-red-600 dark:text-red-400' : 'text-stone-900 dark:text-stone-100'}`}>Select Size</span>
                  {showSizeError && (
                    <span className="text-xs text-red-500 dark:text-red-400 font-medium flex items-center animate-pulse bg-red-50 dark:bg-red-900/20 px-2 py-0.5 rounded-full border border-red-100 dark:border-red-900/30">
                      <AlertCircle size={12} className="mr-1" /> Required
                    </span>
                  )}
                </div>
                <button 
                  onClick={() => setIsSizeGuideOpen(true)}
                  className="text-xs text-stone-500 dark:text-stone-400 underline hover:text-terracotta cursor-pointer flex items-center"
                >
                  <Ruler size={14} className="mr-1" /> Size Guide
                </button>
              </div>
              <div className="flex flex-wrap gap-3">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => handleSizeSelect(size)}
                    className={`w-14 h-14 flex items-center justify-center border text-sm font-bold transition-all duration-200 rounded-2xl
                      ${selectedSize === size 
                        ? 'border-terracotta bg-terracotta text-white shadow-lg transform scale-110' 
                        : showSizeError
                          ? 'border-red-300 bg-red-50 text-stone-900 hover:border-red-400 dark:bg-red-900/20 dark:border-red-800 dark:text-stone-200'
                          : 'border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-200 hover:border-terracotta dark:hover:border-terracotta hover:text-terracotta bg-white dark:bg-stone-900'
                      }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
              {showSizeError && (
                <p className="text-red-500 dark:text-red-400 text-sm mt-2 flex items-center">
                  Please select a size before adding to cart.
                </p>
              )}
            </div>

            {/* Quantity & Add to Cart */}
            <div className="flex flex-col sm:flex-row gap-4 mb-10">
              <div className="flex items-center border border-stone-200 dark:border-stone-700 rounded-full w-max bg-white dark:bg-stone-900 shadow-sm">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-4 hover:bg-stone-50 dark:hover:bg-stone-800 text-stone-600 dark:text-stone-300 transition-colors rounded-l-full"
                >
                  <Minus size={18} />
                </button>
                <span className="w-12 text-center font-bold text-stone-900 dark:text-stone-100">{quantity}</span>
                <button 
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-4 hover:bg-stone-50 dark:hover:bg-stone-800 text-stone-600 dark:text-stone-300 transition-colors rounded-r-full"
                >
                  <Plus size={18} />
                </button>
              </div>
              
              {product.stock > 0 ? (
                <button 
                  ref={addToCartBtnRef}
                  onClick={handleAddToCart}
                  className="flex-1 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 font-bold py-4 px-8 hover:bg-terracotta dark:hover:bg-stone-300 transition-all duration-300 shadow-xl hover:shadow-terracotta/30 active:scale-[0.98] rounded-full uppercase tracking-wider"
                >
                  Add to Cart - ${(product.price * quantity).toFixed(2)}
                </button>
              ) : (
                <button 
                  onClick={handleNotifyMe}
                  className="flex-1 bg-stone-200 dark:bg-stone-800 text-stone-500 dark:text-stone-400 font-bold py-4 px-8 hover:bg-stone-300 dark:hover:bg-stone-700 transition-all duration-300 rounded-full uppercase tracking-wider"
                >
                  Out of Stock - Notify Me
                </button>
              )}
            </div>
          </Reveal>

          {/* Feature highlights */}
          <Reveal direction='left' delay={300}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-stone-100 dark:border-stone-800 pt-8">
              <div className="flex items-start space-x-3 bg-stone-50 dark:bg-stone-900 p-4 rounded-2xl">
                <Truck className="text-terracotta mt-1" size={24} />
                <div>
                  <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100">Free Shipping</h4>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">On orders over $200</p>
                </div>
              </div>
              <div className="flex items-start space-x-3 bg-stone-50 dark:bg-stone-900 p-4 rounded-2xl">
                <RefreshCcw className="text-terracotta mt-1" size={24} />
                <div>
                  <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100">Free Returns</h4>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">Within 30 days</p>
                </div>
              </div>
              <div className="flex items-start space-x-3 bg-stone-50 dark:bg-stone-900 p-4 rounded-2xl">
                <ShieldCheck className="text-terracotta mt-1" size={24} />
                <div>
                  <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100">Secure Payment</h4>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">100% secure checkout</p>
                </div>
              </div>
            </div>
            
            {/* Details list */}
            <div className="mt-10">
              <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wide mb-4">Product Details</h3>
              <ul className="list-disc list-inside space-y-2 text-stone-600 dark:text-stone-300 text-sm bg-stone-50 dark:bg-stone-900 p-6 rounded-2xl">
                {product.details.map((detail, idx) => (
                  <li key={idx} className="leading-relaxed">{detail}</li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>

      <StickyActionBar 
        product={product}
        isVisible={showStickyBar}
        onAddToCart={() => {
          // Scroll to top to add to cart
          window.scrollTo({ top: 0, behavior: 'smooth' });
          // Optionally auto-open size error if none selected, handled by state
          setTimeout(() => {
             if (!selectedSize) setShowSizeError(true);
          }, 800);
        }}
        onToggleFavorite={onToggleFavorite}
        isFavorite={isFavorite}
        onCopyLink={handleCopyLink}
        onSizeGuide={() => setIsSizeGuideOpen(true)}
      />

      {/* Size Guide Modal */}
      <Modal 
        isOpen={isSizeGuideOpen} 
        onClose={() => setIsSizeGuideOpen(false)} 
        title="Size Guide"
        animationType="slide"
      >
        <div className="overflow-x-auto">
          <p className="text-stone-500 dark:text-stone-400 mb-6 text-sm">
            Measurements are in inches. Fits may vary by style or personal preference.
          </p>
          <table className="w-full text-left text-sm text-stone-600 dark:text-stone-300 border-collapse">
            <thead>
              <tr className="bg-stone-100 dark:bg-stone-800 border-b border-stone-200 dark:border-stone-700">
                <th className="px-4 py-3 font-bold uppercase">Size</th>
                <th className="px-4 py-3 font-bold uppercase">US</th>
                <th className="px-4 py-3 font-bold uppercase">Bust</th>
                <th className="px-4 py-3 font-bold uppercase">Waist</th>
                <th className="px-4 py-3 font-bold uppercase">Hips</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
              <tr>
                <td className="px-4 py-3 font-bold">XS</td>
                <td className="px-4 py-3">0-2</td>
                <td className="px-4 py-3">31-33"</td>
                <td className="px-4 py-3">23-25"</td>
                <td className="px-4 py-3">33-35"</td>
              </tr>
              <tr className="bg-stone-50/50 dark:bg-stone-800/30">
                <td className="px-4 py-3 font-bold">S</td>
                <td className="px-4 py-3">4-6</td>
                <td className="px-4 py-3">33-35"</td>
                <td className="px-4 py-3">25-27"</td>
                <td className="px-4 py-3">35-37"</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-bold">M</td>
                <td className="px-4 py-3">8-10</td>
                <td className="px-4 py-3">35-37"</td>
                <td className="px-4 py-3">27-29"</td>
                <td className="px-4 py-3">37-39"</td>
              </tr>
              <tr className="bg-stone-50/50 dark:bg-stone-800/30">
                <td className="px-4 py-3 font-bold">L</td>
                <td className="px-4 py-3">12-14</td>
                <td className="px-4 py-3">37-40"</td>
                <td className="px-4 py-3">29-32"</td>
                <td className="px-4 py-3">39-42"</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-bold">XL</td>
                <td className="px-4 py-3">16-18</td>
                <td className="px-4 py-3">40-43"</td>
                <td className="px-4 py-3">32-35"</td>
                <td className="px-4 py-3">42-45"</td>
              </tr>
            </tbody>
          </table>
          <div className="mt-6 p-4 bg-stone-50 dark:bg-stone-800 rounded-xl">
            <h4 className="font-bold text-stone-900 dark:text-white mb-2 text-sm">How to Measure</h4>
            <ul className="list-disc list-inside text-xs space-y-1 text-stone-500 dark:text-stone-400">
              <li><strong>Bust:</strong> Measure around the fullest part of your chest.</li>
              <li><strong>Waist:</strong> Measure around your natural waistline.</li>
              <li><strong>Hips:</strong> Measure around the fullest part of your hips.</li>
            </ul>
          </div>
        </div>
      </Modal>

      {/* AR Modal */}
      <ARModal 
        isOpen={isAROpen}
        onClose={() => setIsAROpen(false)}
        product={product}
      />
    </section>
  );
};

export default ProductHero;