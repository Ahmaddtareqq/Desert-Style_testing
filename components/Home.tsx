
import React, { useState, useMemo } from 'react';
import { ArrowRight, CheckCircle, AlertCircle } from 'lucide-react';
import { Product } from '../types';
import Reveal from './Reveal';

interface HomeProps {
  onNavigate: (view: string) => void;
  featuredProducts: Product[];
  onProductClick: (product: Product) => void;
  products: Product[];
  recentlyViewedIds: string[];
}

const Home: React.FC<HomeProps> = ({ onNavigate, featuredProducts, onProductClick, products, recentlyViewedIds }) => {
  const [email, setEmail] = useState('');
  const [subscribeStatus, setSubscribeStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [subscribeMessage, setSubscribeMessage] = useState('');

  const handleSubscribe = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!email || !emailRegex.test(email)) {
      setSubscribeStatus('error');
      setSubscribeMessage('Please enter a valid email address.');
      return;
    }
    
    // Simulate successful subscription
    setSubscribeStatus('success');
    setSubscribeMessage('Thank you for subscribing!');
    setEmail('');
    
    // Clear message after 4 seconds
    setTimeout(() => {
      setSubscribeStatus('idle');
      setSubscribeMessage('');
    }, 4000);
  };

  // Personalized Recommendations Logic
  const recommendedProducts = useMemo(() => {
    if (recentlyViewedIds.length === 0) return [];

    // 1. Find categories of recently viewed products
    const viewedCategories = new Set<string>();
    products.forEach(p => {
      if (recentlyViewedIds.includes(p.id)) {
        viewedCategories.add(p.category);
      }
    });

    // 2. Filter products that match viewed categories but haven't been viewed recently
    const potentialRecs = products.filter(p => 
      viewedCategories.has(p.category) && !recentlyViewedIds.includes(p.id)
    );

    // 3. Shuffle and pick 4
    return potentialRecs.sort(() => 0.5 - Math.random()).slice(0, 4);
  }, [products, recentlyViewedIds]);

  return (
    <div className="flex flex-col w-full">
      {/* Hero Banner */}
      <section className="relative h-[80vh] w-full bg-stone-200 dark:bg-stone-900 overflow-hidden">
        <img 
          src="https://picsum.photos/seed/desert_hero/1920/1080" 
          alt="Desert Landscape Fashion" 
          className="absolute inset-0 w-full h-full object-cover object-center brightness-[0.85] animate-zoom-in duration-[2000ms]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-900/60 to-transparent" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <Reveal delay={200} direction='up'>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-serif font-bold text-white mb-6 tracking-tight shadow-sm drop-shadow-md">
              Discover Desert-Inspired Fashion
            </h1>
          </Reveal>
          <Reveal delay={400} direction='up'>
            <p className="text-lg md:text-xl text-stone-100 max-w-2xl mb-10 font-light leading-relaxed drop-shadow-sm">
              Timeless silhouettes crafted from natural fibers. Embrace the warmth of the sun and the spirit of the dunes.
            </p>
          </Reveal>
          <Reveal delay={600} direction='up'>
            <button 
              onClick={() => onNavigate('new-arrivals')}
              className="bg-terracotta text-white px-10 py-4 text-base font-semibold uppercase tracking-widest hover:bg-white hover:text-terracotta transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:-translate-y-1 rounded-full"
            >
              Shop Now
            </button>
          </Reveal>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
        <Reveal>
          <h2 className="text-2xl font-serif font-bold text-stone-900 dark:text-stone-100 mb-8 text-center uppercase tracking-widest">Shop by Category</h2>
        </Reveal>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { title: 'New Arrivals', image: 'https://picsum.photos/seed/fashion_new/600/800', link: 'new-arrivals' },
            { title: 'Collections', image: 'https://picsum.photos/seed/fashion_col/600/800', link: 'collections' },
            { title: 'Accessories', image: 'https://picsum.photos/seed/fashion_acc/600/800', link: 'accessories' }
          ].map((cat, idx) => (
            <Reveal key={cat.title} delay={idx * 150}>
              <div 
                className="group relative h-96 overflow-hidden cursor-pointer rounded-3xl shadow-md"
                onClick={() => onNavigate(cat.link)}
              >
                <img 
                  src={cat.image} 
                  alt={cat.title} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors duration-300" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="bg-white/95 dark:bg-stone-900/95 backdrop-blur-sm px-8 py-3 uppercase tracking-widest font-semibold text-stone-900 dark:text-white group-hover:bg-terracotta group-hover:text-white transition-all duration-300 rounded-full shadow-lg">
                    {cat.title}
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Personalized Recommendations */}
      {recommendedProducts.length > 0 && (
        <section className="bg-stone-50 dark:bg-stone-950 py-20 border-t border-stone-200 dark:border-stone-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="flex justify-between items-end mb-10">
                <div>
                  <h2 className="text-3xl font-serif font-bold text-stone-900 dark:text-stone-100 mb-2">Picked For You</h2>
                  <p className="text-stone-500 dark:text-stone-400">Based on your recent browsing history.</p>
                </div>
              </div>
            </Reveal>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
              {recommendedProducts.map((product, idx) => (
                <Reveal key={product.id} delay={idx * 100}>
                  <div 
                    className="group cursor-pointer"
                    onClick={() => onProductClick(product)}
                  >
                    <div className="aspect-[3/4] w-full overflow-hidden bg-stone-200 dark:bg-stone-800 mb-4 relative rounded-2xl shadow-sm">
                      <img 
                        src={product.image} 
                        alt={product.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {/* Quick Add Overlay */}
                      <div className="absolute inset-x-0 bottom-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <button className="w-full bg-white/95 dark:bg-stone-900/95 backdrop-blur-sm text-stone-900 dark:text-white py-3 text-sm font-bold uppercase tracking-wider hover:bg-stone-900 hover:text-white dark:hover:bg-white dark:hover:text-stone-900 transition-colors shadow-lg rounded-xl">
                          View Product
                        </button>
                      </div>
                    </div>
                    <h3 className="text-lg font-medium text-stone-900 dark:text-stone-100 group-hover:text-terracotta transition-colors line-clamp-1">{product.title}</h3>
                    <p className="text-stone-500 dark:text-stone-400 text-sm mt-1 mb-2">{product.category}</p>
                    <p className="text-stone-900 dark:text-stone-100 font-semibold">${product.price.toFixed(2)}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* New Arrivals Preview */}
      <section className="bg-white dark:bg-stone-950 py-20 border-t border-stone-200 dark:border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex justify-between items-end mb-10">
              <div>
                <h2 className="text-3xl font-serif font-bold text-stone-900 dark:text-stone-100 mb-2">New Arrivals</h2>
                <p className="text-stone-500 dark:text-stone-400">Fresh styles for the season.</p>
              </div>
              <button 
                onClick={() => onNavigate('new-arrivals')}
                className="hidden sm:flex items-center text-terracotta font-medium hover:text-stone-900 dark:hover:text-stone-100 transition-colors group"
              >
                View All <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" size={18} />
              </button>
            </div>
          </Reveal>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
            {featuredProducts.slice(0, 4).map((product, idx) => (
              <Reveal key={product.id} delay={idx * 100}>
                <div 
                  className="group cursor-pointer"
                  onClick={() => onProductClick(product)}
                >
                  <div className="aspect-[3/4] w-full overflow-hidden bg-stone-200 dark:bg-stone-800 mb-4 relative rounded-2xl shadow-sm">
                    <img 
                      src={product.image} 
                      alt={product.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {/* Quick Add Overlay */}
                    <div className="absolute inset-x-0 bottom-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <button className="w-full bg-white/95 dark:bg-stone-900/95 backdrop-blur-sm text-stone-900 dark:text-white py-3 text-sm font-bold uppercase tracking-wider hover:bg-stone-900 hover:text-white dark:hover:bg-white dark:hover:text-stone-900 transition-colors shadow-lg rounded-xl">
                        View Product
                      </button>
                    </div>
                  </div>
                  <h3 className="text-lg font-medium text-stone-900 dark:text-stone-100 group-hover:text-terracotta transition-colors line-clamp-1">{product.title}</h3>
                  <p className="text-stone-500 dark:text-stone-400 text-sm mt-1 mb-2">{product.category}</p>
                  <p className="text-stone-900 dark:text-stone-100 font-semibold">${product.price.toFixed(2)}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-8 sm:hidden flex justify-center">
            <button 
              onClick={() => onNavigate('new-arrivals')}
              className="flex items-center text-terracotta font-medium hover:text-stone-900 dark:hover:text-stone-100 transition-colors"
            >
              View All <ArrowRight className="ml-2" size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* Newsletter Teaser */}
      <section className="bg-terracotta py-24 rounded-t-[3rem] -mt-10 relative z-10 shadow-inner">
        <Reveal>
          <div className="max-w-4xl mx-auto px-4 text-center text-white">
            <h2 className="text-3xl md:text-4xl font-serif font-bold mb-6">Join the Tribe</h2>
            <p className="text-lg text-stone-100 mb-10 max-w-2xl mx-auto">
              Sign up for our newsletter to receive updates on new collections, exclusive desert styling tips, and early access to sales.
            </p>
            <div className="flex flex-col items-center">
              <div className="flex flex-col sm:flex-row justify-center gap-4 w-full max-w-lg">
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSubscribe()}
                  placeholder="Enter your email address" 
                  className="w-full px-6 py-4 bg-white/10 border border-white/30 text-white placeholder-white/70 focus:outline-none focus:bg-white/20 focus:border-white transition-all rounded-full"
                />
                <button 
                  onClick={handleSubscribe}
                  className="bg-stone-900 dark:bg-stone-950 text-white px-8 py-4 font-bold uppercase tracking-widest hover:bg-white hover:text-stone-900 transition-colors rounded-full shadow-lg"
                >
                  Subscribe
                </button>
              </div>
              
              {/* Feedback Message */}
              {subscribeStatus !== 'idle' && (
                <div className={`mt-6 px-6 py-3 rounded-full flex items-center text-sm font-medium animate-in fade-in slide-in-from-top-2 shadow-sm ${
                  subscribeStatus === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {subscribeStatus === 'success' ? <CheckCircle size={16} className="mr-2" /> : <AlertCircle size={16} className="mr-2" />}
                  {subscribeMessage}
                </div>
              )}
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
};

export default Home;
