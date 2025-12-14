import React, { useState, useRef, useEffect } from 'react';
import { ShoppingBag, Menu, X, Search, User as UserIcon, LogOut, Settings, Package, Heart, UserCircle, Sun, Moon, ArrowRight, Sparkles } from 'lucide-react';
import { Product, User } from '../types';

interface NavbarProps {
  cartCount: number;
  onNavigate: (view: string) => void;
  onSearch: (query: string) => void;
  products: Product[];
  onProductSelect: (product: Product) => void;
  currentUser: User | null;
  onLogout: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ 
  cartCount, 
  onNavigate, 
  onSearch, 
  products, 
  onProductSelect,
  currentUser,
  onLogout,
  isDarkMode,
  onToggleTheme
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [liveResults, setLiveResults] = useState<Product[]>([]);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchDropdownRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Focus input when opened
  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
      setIsMenuOpen(false); // Close mobile menu if search opens
    }
  }, [isSearchOpen]);

  // Handle clicking outside to close dropdowns/search
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      // Close User Menu
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
      // Close Search Dropdown
      if (
        isSearchOpen && 
        searchDropdownRef.current && 
        !searchDropdownRef.current.contains(event.target as Node) &&
        !(event.target as HTMLElement).closest('button[aria-label="Open Search"]')
      ) {
        handleCloseSearch();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isSearchOpen]);

  const handleCloseSearch = () => {
    setIsSearchOpen(false);
    setSearchQuery('');
    setLiveResults([]);
  };

  const handleNavClick = (view: string) => {
    onNavigate(view);
    setIsMenuOpen(false);
    setIsUserMenuOpen(false);
    handleCloseSearch();
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);

    if (query.trim().length > 0) {
      const lowerQuery = query.toLowerCase();
      const results = products.filter(p => 
        p.title.toLowerCase().includes(lowerQuery) || 
        p.category.toLowerCase().includes(lowerQuery)
      ).slice(0, 6);
      setLiveResults(results);
    } else {
      setLiveResults([]);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onSearch(searchQuery);
      handleCloseSearch();
    }
  };

  const handleResultClick = (product: Product) => {
    onProductSelect(product);
    handleCloseSearch();
  };

  const handleLogoutClick = () => {
    onLogout();
    setIsUserMenuOpen(false);
    onNavigate('home');
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
    if (!isMenuOpen) setIsSearchOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 w-full bg-stone-50/95 dark:bg-stone-900/95 backdrop-blur-md border-b border-stone-200 dark:border-stone-800 shadow-sm transition-all duration-300 h-16 md:h-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full h-full relative z-30 bg-inherit">
        <div className="flex justify-between items-center h-full">
          
          {/* Left: Mobile Menu & Logo */}
          <div className="flex items-center gap-4 flex-shrink-0">
            <button 
              onClick={toggleMenu}
              className="text-stone-800 dark:text-stone-200 hover:text-terracotta dark:hover:text-terracotta p-2 -ml-2 md:hidden rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors flex items-center justify-center"
              aria-label="Menu"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            <button 
              onClick={() => handleNavClick('home')}
              className="text-xl md:text-2xl font-serif font-bold tracking-wider text-stone-900 dark:text-stone-50 uppercase hover:text-terracotta transition-colors flex items-center"
            >
              Desert Style
            </button>
          </div>

          {/* Center: Desktop Navigation (Absolutely Centered) */}
          <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 items-center space-x-8">
            <button onClick={() => handleNavClick('home')} className="text-stone-600 dark:text-stone-300 hover:text-terracotta dark:hover:text-terracotta transition-colors uppercase text-xs tracking-widest font-bold py-2">Home</button>
            <button onClick={() => handleNavClick('new-arrivals')} className="text-stone-600 dark:text-stone-300 hover:text-terracotta dark:hover:text-terracotta transition-colors uppercase text-xs tracking-widest font-bold py-2">New Arrivals</button>
            <button onClick={() => handleNavClick('collections')} className="text-stone-600 dark:text-stone-300 hover:text-terracotta dark:hover:text-terracotta transition-colors uppercase text-xs tracking-widest font-bold py-2">Collections</button>
            <button onClick={() => handleNavClick('accessories')} className="text-stone-600 dark:text-stone-300 hover:text-terracotta dark:hover:text-terracotta transition-colors uppercase text-xs tracking-widest font-bold py-2">Accessories</button>
          </div>

          {/* Right: Actions Group */}
          <div className="flex items-center gap-1 sm:gap-4 flex-shrink-0">
             
             {/* Search Trigger */}
             <button
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className={`text-stone-800 dark:text-stone-200 hover:text-terracotta dark:hover:text-terracotta p-2 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center justify-center transition-colors ${isSearchOpen ? 'text-terracotta bg-stone-100 dark:bg-stone-800' : ''}`}
              aria-label="Open Search"
              aria-expanded={isSearchOpen}
            >
              <Search size={20} />
            </button>

             {/* Theme Toggle */}
             <button
              onClick={onToggleTheme}
              className="text-stone-800 dark:text-stone-200 hover:text-terracotta dark:hover:text-terracotta p-2 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 hidden sm:flex items-center justify-center transition-colors"
              title="Toggle Theme"
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            {/* Account / Login Logic */}
            {currentUser ? (
                 <div className="relative flex items-center" ref={userMenuRef}>
                   <button 
                     onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                     className="text-stone-800 dark:text-stone-200 hover:text-terracotta p-1 pr-2 transition-colors flex items-center gap-2 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 border border-transparent hover:border-stone-200 dark:hover:border-stone-700"
                   >
                     {currentUser.profileImage ? (
                       <div className="w-8 h-8 rounded-full overflow-hidden border border-stone-200 dark:border-stone-700 flex items-center justify-center">
                          <img src={currentUser.profileImage} alt={currentUser.name} className="w-full h-full object-cover" />
                       </div>
                     ) : (
                       <div className="w-8 h-8 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-600 dark:text-stone-400">
                          <UserIcon size={16} />
                       </div>
                     )}
                     <span className="text-sm font-medium hidden xl:inline-block">{currentUser.name.split(' ')[0]}</span>
                   </button>
                   {isUserMenuOpen && (
                     <div className="absolute right-0 top-full mt-2 w-64 bg-white dark:bg-stone-900 rounded-3xl shadow-xl border border-stone-100 dark:border-stone-800 py-2 z-50 animate-in fade-in slide-in-from-top-2 overflow-hidden">
                        <div className="px-6 py-4 border-b border-stone-100 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50">
                          <p className="text-sm font-bold text-stone-900 dark:text-stone-100">{currentUser.name}</p>
                          <p className="text-xs text-stone-500 dark:text-stone-400 truncate">{currentUser.email}</p>
                        </div>
                        
                        <div className="p-2">
                          <button onClick={() => handleNavClick('profile')} className="w-full text-left px-4 py-3 text-sm text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800 hover:text-terracotta flex items-center rounded-xl transition-colors">
                            <UserCircle size={18} className="mr-3 text-stone-400" /> My Profile
                          </button>
                          <button onClick={() => handleNavClick('orders')} className="w-full text-left px-4 py-3 text-sm text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800 hover:text-terracotta flex items-center rounded-xl transition-colors">
                            <Package size={18} className="mr-3 text-stone-400" /> My Orders
                          </button>
                          <button onClick={() => handleNavClick('favorites')} className="w-full text-left px-4 py-3 text-sm text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800 hover:text-terracotta flex items-center rounded-xl transition-colors">
                            <Heart size={18} className="mr-3 text-stone-400" /> My Wishlist
                          </button>
                          {currentUser.role === 'admin' && (
                            <button onClick={() => handleNavClick('admin-dashboard')} className="w-full text-left px-4 py-3 text-sm text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800 hover:text-terracotta flex items-center rounded-xl transition-colors">
                              <Settings size={18} className="mr-3 text-stone-400" /> Admin Panel
                            </button>
                          )}
                        </div>

                        <div className="border-t border-stone-100 dark:border-stone-800 p-2">
                          <button onClick={handleLogoutClick} className="w-full text-left px-4 py-3 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center rounded-xl transition-colors font-medium">
                            <LogOut size={18} className="mr-3" /> Logout
                          </button>
                        </div>
                     </div>
                   )}
                 </div>
              ) : (
                <div className="flex items-center space-x-2 h-full">
                  <button 
                    onClick={() => handleNavClick('login')}
                    className="text-sm font-bold text-stone-600 dark:text-stone-300 hover:text-terracotta transition-colors px-3 py-2 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800"
                  >
                    Login
                  </button>
                  <button 
                    onClick={() => handleNavClick('signup')}
                    className="hidden sm:block text-sm font-bold bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 px-5 py-2.5 rounded-full hover:bg-terracotta dark:hover:bg-stone-300 transition-all shadow-md hover:shadow-lg uppercase tracking-wider text-xs"
                  >
                    Sign Up
                  </button>
                </div>
              )}
              
              <div className="relative flex items-center justify-center">
                <button 
                  className="text-stone-800 dark:text-stone-200 hover:text-terracotta dark:hover:text-terracotta p-2 transition-colors rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center justify-center"
                  onClick={() => handleNavClick('cart')}
                >
                  <ShoppingBag size={20} />
                </button>
                {cartCount > 0 && (
                  <span className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-terracotta rounded-full shadow-sm ring-2 ring-white dark:ring-stone-900">
                    {cartCount}
                  </span>
                )}
              </div>
          </div>
        </div>
      </div>

      {/* Modern Edgy Dropdown Search Bar - Adaptive Theme */}
      <div 
        ref={searchDropdownRef}
        className={`absolute top-full left-0 w-full 
          bg-white/95 dark:bg-stone-950/95 
          backdrop-blur-xl 
          border-b border-stone-200 dark:border-white/10 
          shadow-xl dark:shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)] 
          transition-all duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1.0)] 
          transform origin-top z-20 overflow-hidden 
          ${isSearchOpen ? 'translate-y-0 opacity-100 visible' : '-translate-y-4 opacity-0 invisible pointer-events-none'}`}
      >
         <div className="max-w-4xl mx-auto px-4 py-8">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center w-full group">
                <div className="absolute left-5 top-1/2 -translate-y-1/2 flex items-center justify-center text-stone-400 dark:text-stone-500 group-focus-within:text-terracotta transition-colors duration-300 pointer-events-none">
                   <Search size={20} />
                </div>
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={handleSearchChange}
                  placeholder="Search products..."
                  className="w-full h-16 pl-14 pr-14 
                    bg-stone-50 dark:bg-white/5 
                    border border-stone-200 dark:border-white/10 
                    rounded-2xl outline-none 
                    text-stone-900 dark:text-white 
                    placeholder-stone-400 dark:placeholder-stone-500 
                    text-lg shadow-inner 
                    focus:border-terracotta dark:focus:border-terracotta 
                    focus:ring-1 focus:ring-terracotta 
                    focus:shadow-[0_0_20px_rgba(156,66,33,0.1)] dark:focus:shadow-[0_0_20px_rgba(156,66,33,0.3)] 
                    transition-all duration-300 tracking-wide font-sans"
                  aria-label="Search products"
                />
                <button 
                  type="button" 
                  onClick={handleCloseSearch}
                  className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center justify-center p-2 text-stone-400 hover:text-terracotta dark:text-stone-500 dark:hover:text-terracotta hover:bg-stone-100 dark:hover:bg-white/10 rounded-full transition-all duration-300"
                  aria-label="Close Search"
                >
                  <X size={20} />
                </button>
            </form>

            {/* Live Results - Floating Cards Style */}
            {isSearchOpen && liveResults.length > 0 && (
               <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-4">
                 <div className="sm:col-span-2 flex items-center gap-2 text-xs font-bold text-stone-500 dark:text-stone-500 uppercase tracking-widest mb-2 px-2">
                    <Sparkles size={12} className="text-terracotta" />
                    Top Suggestions
                 </div>
                 {liveResults.map((product) => (
                   <div 
                     key={product.id}
                     onClick={() => handleResultClick(product)}
                     className="group flex items-center gap-4 p-3 
                       bg-stone-50 hover:bg-stone-100 dark:bg-white/5 dark:hover:bg-white/10 
                       border border-stone-100 hover:border-terracotta/30 dark:border-white/5 dark:hover:border-terracotta/30 
                       rounded-xl cursor-pointer transition-all duration-300 
                       hover:shadow-md dark:hover:shadow-[0_0_15px_rgba(0,0,0,0.3)] 
                       hover:-translate-y-0.5"
                   >
                     <div className="w-16 h-20 bg-stone-200 dark:bg-stone-800 rounded-lg overflow-hidden flex-shrink-0 relative">
                       <img src={product.image} alt={product.title} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" />
                     </div>
                     <div className="flex-1 min-w-0">
                       <h4 className="text-sm font-bold text-stone-900 dark:text-stone-200 group-hover:text-terracotta dark:group-hover:text-white truncate transition-colors">{product.title}</h4>
                       <p className="text-xs text-stone-500 dark:text-stone-500 group-hover:text-stone-700 dark:group-hover:text-terracotta mb-1 transition-colors uppercase tracking-wide">{product.category}</p>
                       <span className="text-sm font-bold text-stone-600 dark:text-stone-400 group-hover:text-stone-900 dark:group-hover:text-white transition-colors">${product.price.toFixed(2)}</span>
                     </div>
                     <div className="text-stone-400 group-hover:text-terracotta transition-colors pr-2">
                        <ArrowRight size={18} />
                     </div>
                   </div>
                 ))}
                 <button 
                   onClick={handleSearchSubmit}
                   className="sm:col-span-2 w-full text-center py-4 text-xs font-bold uppercase tracking-widest 
                     text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white 
                     hover:bg-stone-100 dark:hover:bg-white/5 
                     rounded-xl transition-all duration-300 border border-transparent hover:border-stone-200 dark:hover:border-white/10"
                 >
                   View all results for "{searchQuery}"
                 </button>
               </div>
            )}
         </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-stone-50 dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800 animate-in slide-in-from-top-5 absolute top-16 w-full z-20 shadow-xl">
          <div className="px-4 pt-4 pb-6 space-y-2">
            <button onClick={() => handleNavClick('home')} className="block w-full text-left px-4 py-3 text-stone-600 dark:text-stone-300 hover:text-terracotta hover:bg-stone-100 dark:hover:bg-stone-800 rounded-xl text-base font-medium transition-colors">Home</button>
            <button onClick={() => handleNavClick('new-arrivals')} className="block w-full text-left px-4 py-3 text-stone-600 dark:text-stone-300 hover:text-terracotta hover:bg-stone-100 dark:hover:bg-stone-800 rounded-xl text-base font-medium transition-colors">New Arrivals</button>
            <button onClick={() => handleNavClick('collections')} className="block w-full text-left px-4 py-3 text-stone-600 dark:text-stone-300 hover:text-terracotta hover:bg-stone-100 dark:hover:bg-stone-800 rounded-xl text-base font-medium transition-colors">Collections</button>
            <button onClick={() => handleNavClick('accessories')} className="block w-full text-left px-4 py-3 text-stone-600 dark:text-stone-300 hover:text-terracotta hover:bg-stone-100 dark:hover:bg-stone-800 rounded-xl text-base font-medium transition-colors">Accessories</button>
            
            <div className="border-t border-stone-200 dark:border-stone-800 mt-2 pt-4">
              <div className="flex justify-between items-center px-4 mb-4">
                 <span className="text-sm font-medium text-stone-500">Theme</span>
                 <button
                  onClick={onToggleTheme}
                  className="flex items-center gap-2 text-stone-800 dark:text-stone-200 bg-stone-100 dark:bg-stone-800 px-3 py-1.5 rounded-full"
                >
                  {isDarkMode ? <><Sun size={16} /> Light Mode</> : <><Moon size={16} /> Dark Mode</>}
                </button>
              </div>

              {!currentUser ? (
                <div className="space-y-2">
                  <button onClick={() => handleNavClick('login')} className="block w-full text-left px-4 py-3 text-stone-600 dark:text-stone-300 hover:text-terracotta hover:bg-stone-100 dark:hover:bg-stone-800 rounded-xl text-base font-medium transition-colors">Login</button>
                  <button onClick={() => handleNavClick('signup')} className="block w-full text-left px-4 py-3 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 rounded-xl text-base font-medium shadow-md">Sign Up</button>
                </div>
              ) : (
                <button onClick={handleLogoutClick} className="block w-full text-left px-4 py-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl text-base font-medium transition-colors">Logout</button>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;