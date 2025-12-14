import React, { useState, useMemo, useRef, useEffect } from 'react';
import Navbar from './components/Navbar';
import ProductHero from './components/ProductHero';
import Reviews from './components/Reviews';
import SuggestedProducts from './components/SuggestedProducts';
import Footer from './components/Footer';
import Home from './components/Home';
import NewArrivals from './components/NewArrivals';
import Cart from './components/Cart';
import Checkout from './components/Checkout';
import OrderConfirmation from './components/OrderConfirmation';
import SearchResults from './components/SearchResults';
import Login from './components/Login';
import SignUp from './components/SignUp';
import AdminDashboard from './components/AdminDashboard';
import UserProfile from './components/UserProfile';
import UserOrders from './components/UserOrders';
import Favorites from './components/Favorites';
import RecentlyViewed from './components/RecentlyViewed';
import ComparisonModal from './components/ComparisonModal';
import Modal from './components/Modal';
import { BarChart2, AlertCircle, Heart } from 'lucide-react';

import { MAIN_PRODUCT, RELATED_PRODUCTS, REVIEWS, NEW_ARRIVALS, COLLECTIONS_PRODUCTS, ACCESSORIES_PRODUCTS, MOCK_USERS, MOCK_ORDERS } from './constants';
import { Product, CartItem, User, Order, Review } from './types';

type View = 'home' | 'product' | 'new-arrivals' | 'collections' | 'accessories' | 'cart' | 'checkout' | 'order-confirmation' | 'search-results' | 'login' | 'signup' | 'admin-dashboard' | 'profile' | 'orders' | 'favorites';

const App: React.FC = () => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [currentView, setCurrentView] = useState<View>('home');
  const [previousBrowsingView, setPreviousBrowsingView] = useState<View>('home');
  const [showNotification, setShowNotification] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Theme State
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [orders, setOrders] = useState<Order[]>(MOCK_ORDERS);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [isLoginPromptOpen, setIsLoginPromptOpen] = useState(false);

  // Reviews State
  const [allReviews, setAllReviews] = useState<Review[]>(REVIEWS);
  
  // New Features State
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>([]);
  const [comparisonIds, setComparisonIds] = useState<string[]>([]);
  const [isComparisonOpen, setIsComparisonOpen] = useState(false);
  
  // State to handle "Login to Review" flow
  const [returnToReview, setReturnToReview] = useState(false);

  // Dynamic Product State (allows Admin to add/delete)
  const [allProducts, setAllProducts] = useState<Product[]>([
      MAIN_PRODUCT, 
      ...RELATED_PRODUCTS, 
      ...NEW_ARRIVALS, 
      ...COLLECTIONS_PRODUCTS, 
      ...ACCESSORIES_PRODUCTS
  ]);

  // State to track which product is currently being viewed
  const [selectedProduct, setSelectedProduct] = useState<Product>(MAIN_PRODUCT);
  
  const notificationTimeoutRef = useRef<number | null>(null);

  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);

  // Initialize Theme & Recently Viewed
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setIsDarkMode(false);
      document.documentElement.classList.remove('dark');
    }

    const savedHistory = localStorage.getItem('recentlyViewed');
    if (savedHistory) {
      setRecentlyViewedIds(JSON.parse(savedHistory));
    }
  }, []);

  const toggleTheme = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setIsDarkMode(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setIsDarkMode(true);
    }
  };

  const handleAddToHistory = (product: Product) => {
    setRecentlyViewedIds(prev => {
      // Remove if exists to move to top, limit to 10
      const filtered = prev.filter(id => id !== product.id);
      const updated = [product.id, ...filtered].slice(0, 10);
      localStorage.setItem('recentlyViewed', JSON.stringify(updated));
      return updated;
    });
  };

  const handleAddToCompare = (product: Product) => {
    setComparisonIds(prev => {
      if (prev.includes(product.id)) {
        return prev.filter(id => id !== product.id);
      }
      if (prev.length >= 4) {
        alert("You can compare up to 4 products at a time.");
        return prev;
      }
      // Open modal automatically when adding 2nd item
      if (prev.length >= 1) setIsComparisonOpen(true);
      return [...prev, product.id];
    });
  };

  const handleRemoveFromCompare = (id: string) => {
    setComparisonIds(prev => prev.filter(cid => cid !== id));
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (notificationTimeoutRef.current) {
        clearTimeout(notificationTimeoutRef.current);
      }
    };
  }, []);

  // --- Auth Handlers ---

  const handlePostLoginNavigation = (user: User) => {
    if (returnToReview) {
      // If user was trying to review, go back to product
      setCurrentView('product');
    } else if (currentView === 'checkout') {
      // If user logged in from checkout, stay there (state updates will refresh view with user data)
      setCurrentView('checkout'); 
    } else if (user.role === 'admin' || user.role === 'staff') {
      setCurrentView('admin-dashboard');
    } else {
      setCurrentView('home');
    }
  };

  const handleLogin = (email: string, password: string): boolean => {
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
      if (user.status === 'blocked') {
        alert("Account blocked. Please contact support.");
        return false;
      }
      
      setCurrentUser(user);
      handlePostLoginNavigation(user);
      return true;
    }
    return false;
  };

  const handleSignUp = (name: string, email: string, password: string, phone: string) => {
    const newUser: User = {
      id: `u-${Date.now()}`,
      name,
      email,
      phone,
      password,
      role: 'user',
      joinedDate: new Date().toISOString().split('T')[0],
      status: 'active',
      authProvider: 'email',
      favorites: [],
      loyaltyPoints: 0
    };
    setUsers([...users, newUser]);
    setCurrentUser(newUser);
    handlePostLoginNavigation(newUser);
  };

  const handleSocialLogin = (provider: 'google' | 'facebook') => {
    const mockSocialUser = {
      google: { 
        name: 'Alex Google', 
        email: 'alex.google@example.com', 
        profileImage: 'https://picsum.photos/seed/googleUser/200' 
      },
      facebook: { 
        name: 'Alex Facebook', 
        email: 'alex.fb@example.com', 
        profileImage: 'https://picsum.photos/seed/fbUser/200' 
      }
    };
    
    const socialData = mockSocialUser[provider];
    
    // Check if user exists
    let user = users.find(u => u.email === socialData.email);

    if (user) {
        if (user.role === 'admin') {
            alert("Admin login not allowed via social providers.");
            return;
        }
        if (user.status === 'blocked') {
            alert("Account blocked. Please contact support.");
            return;
        }
        setCurrentUser(user);
    } else {
        user = {
            id: `u-${Date.now()}`,
            name: socialData.name,
            email: socialData.email,
            role: 'user',
            joinedDate: new Date().toISOString().split('T')[0],
            status: 'active',
            profileImage: socialData.profileImage,
            authProvider: provider,
            favorites: [],
            loyaltyPoints: 0
        };
        setUsers([...users, user]);
        setCurrentUser(user);
    }
    handlePostLoginNavigation(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView('home');
  };

  const handleUpdateProfile = (updatedUser: User) => {
    setUsers(users.map(u => u.id === updatedUser.id ? updatedUser : u));
    setCurrentUser(updatedUser);
  };

  // --- Review Handlers ---
  const handleAddReview = (review: Review) => {
    // Default status approved for now, typically would be 'pending' if moderation is strict
    setAllReviews([review, ...allReviews]);
  };

  const handleUpdateReview = (updatedReview: Review) => {
    setAllReviews(allReviews.map(r => r.id === updatedReview.id ? updatedReview : r));
  };

  const handleDeleteReview = (id: string) => {
    setAllReviews(allReviews.filter(r => r.id !== id));
  };

  const handleUpdateReviewStatus = (id: string, status: 'approved' | 'hidden') => {
    setAllReviews(allReviews.map(r => r.id === id ? { ...r, status } : r));
  };

  // --- Favorites Handler ---
  const handleToggleFavorite = (productId: string) => {
    if (!currentUser) {
      setIsLoginPromptOpen(true);
      return;
    }

    const isFav = currentUser.favorites.includes(productId);
    let newFavs;
    if (isFav) {
      newFavs = currentUser.favorites.filter(id => id !== productId);
    } else {
      newFavs = [...currentUser.favorites, productId];
      // Optional: Show toast for adding
      // You could reuse setShowNotification if you want
    }
    
    const updatedUser = { ...currentUser, favorites: newFavs };
    handleUpdateProfile(updatedUser);
  };

  // --- Admin Handlers ---
  const handleAddProduct = (product: Product) => {
    setAllProducts([product, ...allProducts]);
  };

  const handleEditProduct = (updatedProduct: Product) => {
    setAllProducts(allProducts.map(p => p.id === updatedProduct.id ? updatedProduct : p));
  };

  const handleDeleteProduct = (id: string) => {
    setAllProducts(allProducts.filter(p => p.id !== id));
  };

  const handleUpdateOrderStatus = (id: string, status: 'Processing' | 'Shipped' | 'Delivered') => {
    setOrders(orders.map(o => o.id === id ? { ...o, status } : o));
  };

  const handleToggleUserStatus = (id: string) => {
     setUsers(users.map(u => 
       u.id === id ? { ...u, status: u.status === 'active' ? 'blocked' : 'active' } : u
     ));
  };

  // --- Cart & Checkout Handlers ---
  const handleAddToCart = (product: Product, quantity: number, size: string) => {
    setCartItems(prevItems => {
      const uniqueId = `${product.id}-${size}`;
      const existingItem = prevItems.find(item => item.uniqueId === uniqueId);

      if (existingItem) {
        return prevItems.map(item => 
          item.uniqueId === uniqueId 
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        return [...prevItems, { 
          uniqueId, 
          product, 
          selectedSize: size, 
          quantity 
        }];
      }
    });
    
    setShowNotification(true);
    if (notificationTimeoutRef.current) clearTimeout(notificationTimeoutRef.current);
    notificationTimeoutRef.current = window.setTimeout(() => {
      setShowNotification(false);
      notificationTimeoutRef.current = null;
    }, 3000);
  };

  const handleUpdateCartQuantity = (uniqueId: string, delta: number) => {
    setCartItems(prevItems => 
      prevItems.map(item => {
        if (item.uniqueId === uniqueId) {
          const newQuantity = Math.max(1, item.quantity + delta);
          return { ...item, quantity: newQuantity };
        }
        return item;
      })
    );
  };

  const handleRemoveFromCart = (uniqueId: string) => {
    setCartItems(prevItems => prevItems.filter(item => item.uniqueId !== uniqueId));
  };

  const handlePlaceOrder = (shippingData: any, paymentData: any, total: number) => {
    // Reduce stock for purchased items
    const updatedProducts = allProducts.map(p => {
      const cartItem = cartItems.find(item => item.product.id === p.id);
      if (cartItem) {
        return { ...p, stock: Math.max(0, p.stock - cartItem.quantity) };
      }
      return p;
    });
    setAllProducts(updatedProducts);

    const newOrder: Order = {
      id: `ord-${Math.floor(1000 + Math.random() * 9000)}`,
      userId: currentUser ? currentUser.id : '', // Empty string or special ID for guest
      customerName: shippingData.name,
      date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      total: total,
      status: 'Processing',
      items: cartItems.reduce((acc, item) => acc + item.quantity, 0),
      itemsList: cartItems.map(item => ({
        productId: item.product.id,
        title: item.product.title,
        price: item.product.price,
        quantity: item.quantity,
        image: item.product.image,
        size: item.selectedSize
      }))
    };

    setOrders([newOrder, ...orders]);
    setLastOrder(newOrder);
    
    // Add loyalty points (1 point per dollar)
    if (currentUser) {
        const pointsEarned = Math.floor(total);
        const updatedUser = { 
            ...currentUser, 
            loyaltyPoints: (currentUser.loyaltyPoints || 0) + pointsEarned 
        };
        handleUpdateProfile(updatedUser);
    }

    setCartItems([]);
    setCurrentView('order-confirmation');
    window.scrollTo(0, 0);
  };

  // --- Search & Nav Handlers ---
  const handleSearch = (query: string) => {
    const lowerQuery = query.toLowerCase();
    const results = allProducts.filter(product => 
      product.title.toLowerCase().includes(lowerQuery) || 
      product.category.toLowerCase().includes(lowerQuery)
    );
    setFilteredProducts(results);
    setSearchQuery(query);
    setCurrentView('search-results');
    window.scrollTo(0, 0);
  };

  const handleNavigate = (view: string) => {
    if ((currentView === 'login' || currentView === 'signup') && view !== 'home') {
       // logic if needed
    }

    if (view === 'admin-dashboard' && (!currentUser || (currentUser.role !== 'admin' && currentUser.role !== 'staff'))) {
      setCurrentView('login');
      return;
    }

    if (['profile', 'orders', 'favorites'].includes(view) && !currentUser) {
      setCurrentView('login');
      return;
    }

    if (['home', 'new-arrivals', 'collections', 'accessories', 'search-results'].includes(currentView)) {
      setPreviousBrowsingView(currentView as View);
    }

    setCurrentView(view as View);
    window.scrollTo(0, 0);
  };

  const handleProductSelect = (product: Product) => {
    if (['home', 'new-arrivals', 'collections', 'accessories', 'search-results'].includes(currentView)) {
      setPreviousBrowsingView(currentView as View);
    }
    setSelectedProduct(product);
    setCurrentView('product');
    window.scrollTo(0, 0);
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const newArrivalsList = allProducts.filter(p => p.id.startsWith('na-') || p.id.startsWith('p-'));
  const collectionsList = allProducts.filter(p => p.id.startsWith('col-'));
  const accessoriesList = allProducts.filter(p => p.category === 'Accessories');
  
  // Data for helpers
  const recentlyViewedProducts = allProducts.filter(p => recentlyViewedIds.includes(p.id));
  const comparisonProducts = allProducts.filter(p => comparisonIds.includes(p.id));

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100 font-sans selection:bg-terracotta/30 selection:text-terracotta transition-colors duration-500">
      
      {/* Toast Notification */}
      <div 
        className={`fixed top-24 right-4 z-[60] bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 px-6 py-4 shadow-xl transform transition-all duration-500 ease-in-out cursor-pointer rounded-xl ${showNotification ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}`}
        onClick={() => handleNavigate('cart')}
      >
        <div className="flex items-center space-x-3">
          <div className="h-2 w-2 bg-green-50 rounded-full"></div>
          <div>
            <p className="font-medium">Added to cart</p>
            <p className="text-xs text-stone-400 dark:text-stone-500 mt-1">Click to checkout</p>
          </div>
        </div>
      </div>

      {/* Comparison Floating Button */}
      {comparisonIds.length > 0 && currentView !== 'admin-dashboard' && (
        <button 
          onClick={() => setIsComparisonOpen(true)}
          className="fixed bottom-6 left-6 z-50 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 px-6 py-3 rounded-full shadow-2xl flex items-center gap-2 hover:bg-terracotta transition-all hover:-translate-y-1 animate-in fade-in slide-in-from-bottom-4"
        >
          <BarChart2 size={18} /> 
          <span className="font-bold text-sm uppercase tracking-wide">Compare ({comparisonIds.length})</span>
        </button>
      )}

      {currentView !== 'admin-dashboard' && currentView !== 'checkout' && currentView !== 'order-confirmation' && (
        <Navbar 
          cartCount={cartCount} 
          onNavigate={handleNavigate} 
          onSearch={handleSearch}
          products={allProducts}
          onProductSelect={handleProductSelect}
          currentUser={currentUser}
          onLogout={handleLogout}
          isDarkMode={isDarkMode}
          onToggleTheme={toggleTheme}
        />
      )}
      
      {/* Minimal Header for Checkout/Order Confirmation */}
      {(currentView === 'checkout' || currentView === 'order-confirmation') && (
        <div className="bg-white dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800 py-4 px-6 md:px-12 flex justify-center">
             <button 
              onClick={() => handleNavigate('home')}
              className="text-2xl font-serif font-bold tracking-wider text-stone-900 dark:text-stone-50 uppercase hover:text-terracotta transition-colors"
            >
              Desert Style
            </button>
        </div>
      )}
      
      <main className="flex-grow">
        <div key={currentView} className="animate-fade-in w-full min-h-full">
          {currentView === 'home' && (
            <Home 
              onNavigate={handleNavigate} 
              featuredProducts={allProducts.slice(0, 4)}
              onProductClick={handleProductSelect}
              products={allProducts}
              recentlyViewedIds={recentlyViewedIds}
            />
          )}

          {currentView === 'login' && (
            <Login 
              onLogin={handleLogin} 
              onSocialLogin={handleSocialLogin} 
              onNavigate={handleNavigate} 
            />
          )}

          {currentView === 'signup' && (
            <SignUp 
              onSignUp={handleSignUp} 
              onSocialLogin={handleSocialLogin} 
              onNavigate={handleNavigate} 
            />
          )}

          {currentView === 'admin-dashboard' && currentUser && (currentUser.role === 'admin' || currentUser.role === 'staff') && (
            <AdminDashboard 
              user={currentUser}
              products={allProducts}
              users={users}
              orders={orders}
              reviews={allReviews}
              onAddProduct={handleAddProduct}
              onEditProduct={handleEditProduct}
              onDeleteProduct={handleDeleteProduct}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onToggleUserStatus={handleToggleUserStatus}
              onUpdateReviewStatus={handleUpdateReviewStatus}
              onDeleteReview={handleDeleteReview}
              onLogout={handleLogout}
              onNavigate={handleNavigate}
            />
          )}

          {/* User Account Views */}
          {currentView === 'profile' && currentUser && (
            <UserProfile 
              user={currentUser} 
              onUpdateProfile={handleUpdateProfile} 
            />
          )}

          {currentView === 'orders' && currentUser && (
            <UserOrders 
              orders={orders.filter(o => o.userId === currentUser.id)} 
            />
          )}

          {currentView === 'favorites' && currentUser && (
            <Favorites 
              products={allProducts}
              favoriteIds={currentUser.favorites}
              onProductClick={handleProductSelect}
              onRemoveFavorite={handleToggleFavorite}
              onNavigate={handleNavigate}
            />
          )}
          
          {currentView === 'new-arrivals' && (
            <NewArrivals 
              title="New Arrivals"
              subtitle="Latest Drops"
              description="Explore our latest collection inspired by the shifting sands and twilight hues of the desert."
              products={newArrivalsList} 
              onNavigate={handleNavigate}
              onProductClick={handleProductSelect}
              onAddToCart={(product) => {
                  const defaultSize = product.sizes[0] || 'One Size';
                  handleAddToCart(product, 1, defaultSize);
              }}
              onToggleFavorite={handleToggleFavorite}
              favoriteIds={currentUser?.favorites || []}
            />
          )}

          {currentView === 'collections' && (
            <NewArrivals 
              title="Signature Collections"
              subtitle="Curated Looks"
              description="Timeless pieces designed for the modern nomad. Each item tells a story of craftsmanship and desert soul."
              products={collectionsList} 
              onNavigate={handleNavigate}
              onProductClick={handleProductSelect}
              onAddToCart={(product) => {
                  const defaultSize = product.sizes[0] || 'One Size';
                  handleAddToCart(product, 1, defaultSize);
              }}
              onToggleFavorite={handleToggleFavorite}
              favoriteIds={currentUser?.favorites || []}
            />
          )}

          {currentView === 'accessories' && (
            <NewArrivals 
              title="Accessories"
              subtitle="Finishing Touches"
              description="Handcrafted details to complete your journey. From woven sun hats to artisan jewelry."
              products={accessoriesList} 
              onNavigate={handleNavigate}
              onProductClick={handleProductSelect}
              onAddToCart={(product) => {
                  const defaultSize = product.sizes[0] || 'One Size';
                  handleAddToCart(product, 1, defaultSize);
              }}
              onToggleFavorite={handleToggleFavorite}
              favoriteIds={currentUser?.favorites || []}
            />
          )}

          {currentView === 'search-results' && (
            <SearchResults 
              products={filteredProducts}
              query={searchQuery}
              onNavigate={handleNavigate}
              onProductClick={handleProductSelect}
              onAddToCart={(product) => {
                  const defaultSize = product.sizes[0] || 'One Size';
                  handleAddToCart(product, 1, defaultSize);
              }}
            />
          )}

          {currentView === 'product' && (
            <>
              <ProductHero 
                product={selectedProduct} 
                onAddToCart={(qty, size) => handleAddToCart(selectedProduct, qty, size)} 
                onBack={() => handleNavigate(previousBrowsingView)}
                isFavorite={currentUser?.favorites.includes(selectedProduct.id) || false}
                onToggleFavorite={() => handleToggleFavorite(selectedProduct.id)}
                addToHistory={handleAddToHistory}
                isCompared={comparisonIds.includes(selectedProduct.id)}
                onAddToCompare={handleAddToCompare}
              />
              <RecentlyViewed 
                products={recentlyViewedProducts}
                onProductClick={handleProductSelect}
              />
              <SuggestedProducts 
                products={allProducts.filter(p => p.id !== selectedProduct.id && p.category === selectedProduct.category).slice(0, 4)} 
                onProductClick={handleProductSelect}
                onAddToCart={handleAddToCart}
                onNavigate={handleNavigate}
              />
              <Reviews 
                productId={selectedProduct.id}
                // Only show approved reviews to public users, but all to that user if they wrote it
                reviews={allReviews.filter(r => r.productId === selectedProduct.id && (r.status === 'approved' || r.userId === currentUser?.id))} 
                currentUser={currentUser}
                orders={orders}
                onAddReview={handleAddReview}
                onUpdateReview={handleUpdateReview}
                onDeleteReview={handleDeleteReview}
                onNavigate={handleNavigate}
                onLoginRequested={() => {
                  setReturnToReview(true);
                  setCurrentView('login');
                  window.scrollTo(0,0);
                }}
                autoOpenModal={returnToReview}
                onAutoOpenHandled={() => setReturnToReview(false)}
              />
            </>
          )}

          {currentView === 'cart' && (
            <Cart 
              items={cartItems} 
              onUpdateQuantity={handleUpdateCartQuantity}
              onRemoveItem={handleRemoveFromCart}
              onNavigate={handleNavigate}
              onProductClick={handleProductSelect}
            />
          )}

          {currentView === 'checkout' && (
            <Checkout 
              items={cartItems}
              currentUser={currentUser}
              onPlaceOrder={handlePlaceOrder}
              onNavigate={handleNavigate}
              onLogin={() => {
                // Keep context to return to checkout
                setCurrentView('login'); 
              }}
            />
          )}

          {currentView === 'order-confirmation' && (
            <OrderConfirmation 
              order={lastOrder}
              onNavigate={handleNavigate}
            />
          )}
        </div>
      </main>

      {/* Comparison Modal */}
      <ComparisonModal 
        isOpen={isComparisonOpen}
        onClose={() => setIsComparisonOpen(false)}
        products={comparisonProducts}
        onRemove={handleRemoveFromCompare}
        onAddToCart={(product) => {
           const defaultSize = product.sizes[0] || 'One Size';
           handleAddToCart(product, 1, defaultSize);
        }}
      />

      {/* Wishlist Login Prompt Modal */}
      <Modal
        isOpen={isLoginPromptOpen}
        onClose={() => setIsLoginPromptOpen(false)}
        title="Login Required"
        maxWidth="max-w-md"
        animationType="scale"
      >
        <div className="text-center py-6">
          <div className="w-16 h-16 bg-stone-100 dark:bg-stone-800 rounded-full flex items-center justify-center mx-auto mb-4 text-terracotta">
            <Heart size={32} />
          </div>
          <h3 className="text-xl font-bold text-stone-900 dark:text-white mb-2">Save to Wishlist</h3>
          <p className="text-stone-500 dark:text-stone-400 mb-8">
            Please log in to save products to your wishlist and access them anytime.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => setIsLoginPromptOpen(false)}
              className="px-6 py-3 border border-stone-200 dark:border-stone-700 rounded-xl font-bold text-stone-600 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors uppercase text-sm tracking-wider"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                setIsLoginPromptOpen(false);
                setCurrentView('login');
                window.scrollTo(0,0);
              }}
              className="px-8 py-3 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 rounded-xl font-bold shadow-lg hover:bg-terracotta dark:hover:bg-stone-300 transition-colors uppercase text-sm tracking-wider"
            >
              Login Now
            </button>
          </div>
        </div>
      </Modal>

      {/* Hide footer on admin dashboard and checkout flows for cleaner look */}
      {currentView !== 'admin-dashboard' && currentView !== 'checkout' && currentView !== 'order-confirmation' && <Footer />}
    </div>
  );
};

export default App;