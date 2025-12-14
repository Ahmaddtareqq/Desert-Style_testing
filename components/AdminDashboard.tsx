
import React, { useState, useMemo, useRef } from 'react';
import { Package, Users, ShoppingCart, Plus, Trash2, Edit2, LogOut, ArrowLeft, BarChart2, TrendingUp, AlertTriangle, Search, CheckCircle, XCircle, RotateCcw, Upload, X, Move, MessageSquare, EyeOff, Check, DollarSign, Activity } from 'lucide-react';
import { Product, User, Order, Review } from '../types';

interface AdminDashboardProps {
  user: User;
  products: Product[];
  users: User[];
  orders: Order[];
  reviews: Review[];
  onAddProduct: (product: Product) => void;
  onEditProduct: (product: Product) => void;
  onDeleteProduct: (id: string) => void;
  onUpdateOrderStatus: (id: string, status: 'Processing' | 'Shipped' | 'Delivered') => void;
  onToggleUserStatus: (id: string) => void;
  onUpdateReviewStatus: (id: string, status: 'approved' | 'hidden') => void;
  onDeleteReview: (id: string) => void;
  onLogout: () => void;
  onNavigate: (view: string) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  user, 
  products, 
  users, 
  orders, 
  reviews,
  onAddProduct, 
  onEditProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onToggleUserStatus,
  onUpdateReviewStatus,
  onDeleteReview,
  onLogout,
  onNavigate
}) => {
  // Determine default tab based on role
  const defaultTab = user.role === 'staff' ? 'orders' : 'analytics';
  const [activeTab, setActiveTab] = useState<'analytics' | 'products' | 'users' | 'orders' | 'reviews'>(defaultTab);
  
  // Modals
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);

  // Form State
  const [productForm, setProductForm] = useState<{
    title: string;
    price: string;
    category: string;
    description: string;
    images: string[];
    stock: string;
  }>({
    title: '',
    price: '',
    category: 'Tops',
    description: '',
    images: [],
    stock: '10'
  });

  // Analytics Calculations
  const analytics = useMemo(() => {
    const totalRevenue = orders.reduce((acc, order) => acc + order.total, 0);
    const totalOrders = orders.length;
    const activeUsers = users.filter(u => u.status === 'active').length;
    const lowStockProducts = products.filter(p => p.stock < 10);
    const pendingReviews = reviews.filter(r => r.status === 'pending').length;
    
    // Simple mock data for charts
    const monthlySales = [12000, 15000, 18000, 14000, 22000, 28000];
    const trafficSources = [
      { name: 'Direct', value: 40 },
      { name: 'Social', value: 30 },
      { name: 'Organic', value: 20 },
      { name: 'Referral', value: 10 },
    ];

    return { totalRevenue, totalOrders, activeUsers, lowStockProducts, pendingReviews, monthlySales, trafficSources };
  }, [orders, users, products, reviews]);

  const openAddModal = () => {
    setEditingProduct(null);
    setProductForm({
      title: '',
      price: '',
      category: 'Tops',
      description: '',
      images: [],
      stock: '10'
    });
    setIsProductModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    // Use product.images if available, else fallback to [product.image]
    const images = product.images && product.images.length > 0 
      ? product.images 
      : (product.image ? [product.image] : []);

    setProductForm({
      title: product.title,
      price: product.price.toString(),
      category: product.category,
      description: product.description,
      images: images,
      stock: product.stock.toString()
    });
    setIsProductModalOpen(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const newImages: string[] = [];
      const remainingSlots = 5 - productForm.images.length;
      
      if (remainingSlots <= 0) {
        alert("Maximum 5 images allowed.");
        return;
      }

      const filesToProcess = Array.from(files).slice(0, remainingSlots) as File[];

      for (let i = 0; i < filesToProcess.length; i++) {
        const file = filesToProcess[i];
        
        // Validate file type
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
          alert(`File ${file.name} is not a supported format (JPG, PNG, WEBP).`);
          continue;
        }
        
        // Validate file size (2MB)
        if (file.size > 2 * 1024 * 1024) {
          alert(`File ${file.name} is too large (max 2MB).`);
          continue;
        }

        // Create preview URL
        newImages.push(URL.createObjectURL(file));
      }

      setProductForm(prev => ({ ...prev, images: [...prev.images, ...newImages] }));
    }
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRemoveImage = (index: number) => {
    setProductForm(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleDragStart = (e: React.DragEvent, position: number) => {
    dragItem.current = position;
  };

  const handleDragEnter = (e: React.DragEvent, position: number) => {
    dragOverItem.current = position;
  };

  const handleDragEnd = () => {
    if (dragItem.current !== null && dragOverItem.current !== null) {
      const copyListItems = [...productForm.images];
      const dragItemContent = copyListItems[dragItem.current];
      copyListItems.splice(dragItem.current, 1);
      copyListItems.splice(dragOverItem.current, 0, dragItemContent);
      dragItem.current = null;
      dragOverItem.current = null;
      setProductForm(prev => ({ ...prev, images: copyListItems }));
    }
  };

  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (productForm.images.length === 0) {
      alert("Please upload at least one image for the product.");
      return;
    }

    const productData: Product = {
      id: editingProduct ? editingProduct.id : `p-${Date.now()}`,
      title: productForm.title,
      price: parseFloat(productForm.price),
      category: productForm.category,
      description: productForm.description,
      image: productForm.images[0], // Set primary image to the first one
      images: productForm.images,
      details: editingProduct ? editingProduct.details : ['Handcrafted', 'Sustainable'],
      sizes: editingProduct ? editingProduct.sizes : ['S', 'M', 'L'],
      stock: parseInt(productForm.stock)
    };

    if (editingProduct) {
      onEditProduct(productData);
    } else {
      onAddProduct(productData);
    }
    setIsProductModalOpen(false);
  };

  // Permission Checks
  const isAdmin = user.role === 'admin';
  const isStaff = user.role === 'staff';

  return (
    <div className="min-h-screen bg-stone-100 dark:bg-stone-950 flex flex-col md:flex-row transition-colors duration-300">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-stone-900 dark:bg-stone-900 text-stone-300 flex flex-col h-auto md:h-screen sticky top-0 z-40 shadow-xl border-r border-stone-800">
        <div className="p-8 border-b border-stone-800">
          <h2 className="text-xl font-serif font-bold text-white tracking-wider">Admin Panel</h2>
          <div className="flex flex-col mt-1">
            <span className="text-xs text-stone-500">Logged in as {user.name}</span>
            <span className="text-[10px] uppercase font-bold text-terracotta tracking-wider">{user.role}</span>
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
           {isAdmin && (
             <button 
              onClick={() => setActiveTab('analytics')}
              className={`w-full flex items-center px-4 py-3 rounded-xl transition-all ${activeTab === 'analytics' ? 'bg-terracotta text-white shadow-lg' : 'hover:bg-stone-800 hover:text-white'}`}
            >
              <BarChart2 size={18} className="mr-3" /> Analytics
            </button>
           )}
          <button 
            onClick={() => setActiveTab('products')}
            className={`w-full flex items-center px-4 py-3 rounded-xl transition-all ${activeTab === 'products' ? 'bg-terracotta text-white shadow-lg' : 'hover:bg-stone-800 hover:text-white'}`}
          >
            <Package size={18} className="mr-3" /> Products
          </button>
          <button 
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center px-4 py-3 rounded-xl transition-all ${activeTab === 'orders' ? 'bg-terracotta text-white shadow-lg' : 'hover:bg-stone-800 hover:text-white'}`}
          >
            <ShoppingCart size={18} className="mr-3" /> Orders
          </button>
          {isAdmin && (
            <button 
              onClick={() => setActiveTab('users')}
              className={`w-full flex items-center px-4 py-3 rounded-xl transition-all ${activeTab === 'users' ? 'bg-terracotta text-white shadow-lg' : 'hover:bg-stone-800 hover:text-white'}`}
            >
              <Users size={18} className="mr-3" /> Users
            </button>
          )}
          {isAdmin && (
            <button 
              onClick={() => setActiveTab('reviews')}
              className={`w-full flex items-center px-4 py-3 rounded-xl transition-all ${activeTab === 'reviews' ? 'bg-terracotta text-white shadow-lg' : 'hover:bg-stone-800 hover:text-white'}`}
            >
              <MessageSquare size={18} className="mr-3" /> Reviews
            </button>
          )}
        </nav>

        <div className="p-4 border-t border-stone-800 space-y-2">
           <button 
            onClick={() => onNavigate('home')}
            className="w-full flex items-center px-4 py-3 rounded-xl text-stone-400 hover:text-white hover:bg-stone-800 transition-colors"
          >
            <ArrowLeft size={18} className="mr-3" /> Back to Store
          </button>
          <button 
            onClick={onLogout}
            className="w-full flex items-center px-4 py-3 rounded-xl text-red-400 hover:bg-stone-800 transition-colors"
          >
            <LogOut size={18} className="mr-3" /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        
        {/* Analytics Tab (Admin Only) */}
        {activeTab === 'analytics' && isAdmin && (
          <div className="space-y-8 animate-in fade-in duration-300">
             <h1 className="text-2xl font-bold text-stone-900 dark:text-white">Dashboard Overview</h1>
             
             {/* Stats Cards */}
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
               <div className="bg-white dark:bg-stone-900 p-6 rounded-2xl shadow-sm border border-stone-200 dark:border-stone-800">
                 <div className="flex justify-between items-start">
                   <div>
                     <p className="text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">Total Revenue</p>
                     <h3 className="text-2xl font-bold text-stone-900 dark:text-white mt-2">${analytics.totalRevenue.toFixed(2)}</h3>
                   </div>
                   <div className="p-3 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-full"><DollarSign size={24} /></div>
                 </div>
               </div>
               
               <div className="bg-white dark:bg-stone-900 p-6 rounded-2xl shadow-sm border border-stone-200 dark:border-stone-800">
                 <div className="flex justify-between items-start">
                   <div>
                     <p className="text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">Total Orders</p>
                     <h3 className="text-2xl font-bold text-stone-900 dark:text-white mt-2">{analytics.totalOrders}</h3>
                   </div>
                   <div className="p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-full"><ShoppingCart size={24} /></div>
                 </div>
               </div>

               <div className="bg-white dark:bg-stone-900 p-6 rounded-2xl shadow-sm border border-stone-200 dark:border-stone-800">
                 <div className="flex justify-between items-start">
                   <div>
                     <p className="text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">Total Products</p>
                     <h3 className="text-2xl font-bold text-stone-900 dark:text-white mt-2">{products.length}</h3>
                   </div>
                   <div className="p-3 bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 rounded-full"><Package size={24} /></div>
                 </div>
               </div>

               <div className="bg-white dark:bg-stone-900 p-6 rounded-2xl shadow-sm border border-stone-200 dark:border-stone-800">
                 <div className="flex justify-between items-start">
                   <div>
                     <p className="text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">Active Users</p>
                     <h3 className="text-2xl font-bold text-stone-900 dark:text-white mt-2">{analytics.activeUsers}</h3>
                   </div>
                   <div className="p-3 bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 rounded-full"><Users size={24} /></div>
                 </div>
               </div>
             </div>

             {/* Charts Section */}
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Sales Chart */}
                <div className="bg-white dark:bg-stone-900 p-8 rounded-2xl shadow-sm border border-stone-200 dark:border-stone-800">
                  <h3 className="text-lg font-bold text-stone-900 dark:text-white mb-6 flex items-center">
                    <TrendingUp className="mr-2 text-terracotta" size={20} /> Sales Trend (Last 6 Months)
                  </h3>
                  <div className="h-64 flex items-end justify-between gap-2">
                    {analytics.monthlySales.map((value, idx) => {
                      const height = (value / 30000) * 100;
                      return (
                        <div key={idx} className="w-full bg-stone-100 dark:bg-stone-800 rounded-t-lg relative group overflow-hidden">
                          <div 
                            className="absolute bottom-0 w-full bg-terracotta transition-all duration-1000 ease-out rounded-t-lg opacity-80 group-hover:opacity-100"
                            style={{ height: `${height}%` }}
                          ></div>
                          <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-stone-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                            ${value.toLocaleString()}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex justify-between mt-4 text-xs text-stone-500 font-medium">
                    <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span>
                  </div>
                </div>

                {/* Traffic Chart */}
                <div className="bg-white dark:bg-stone-900 p-8 rounded-2xl shadow-sm border border-stone-200 dark:border-stone-800">
                  <h3 className="text-lg font-bold text-stone-900 dark:text-white mb-6 flex items-center">
                    <Activity className="mr-2 text-blue-500" size={20} /> Traffic Sources
                  </h3>
                  <div className="space-y-4">
                    {analytics.trafficSources.map((source, idx) => (
                      <div key={idx}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="font-medium text-stone-700 dark:text-stone-300">{source.name}</span>
                          <span className="text-stone-500">{source.value}%</span>
                        </div>
                        <div className="w-full bg-stone-100 dark:bg-stone-800 rounded-full h-2">
                          <div 
                            className="h-2 rounded-full bg-stone-900 dark:bg-stone-100 transition-all duration-1000 ease-out"
                            style={{ width: `${source.value}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
             </div>

             {/* Inventory Alerts */}
             <div className="bg-white dark:bg-stone-900 rounded-2xl shadow-sm border border-stone-200 dark:border-stone-800 p-8">
                <h3 className="text-lg font-bold text-stone-900 dark:text-white mb-6 flex items-center">
                  <AlertTriangle className="text-yellow-500 mr-2" size={24} /> Low Stock Alerts
                </h3>
                {analytics.lowStockProducts.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-stone-50/50 dark:bg-stone-800/50">
                        <tr>
                          <th className="px-6 py-4 text-xs font-bold text-stone-500 dark:text-stone-400 uppercase rounded-l-xl">Product</th>
                          <th className="px-6 py-4 text-xs font-bold text-stone-500 dark:text-stone-400 uppercase">Category</th>
                          <th className="px-6 py-4 text-xs font-bold text-stone-500 dark:text-stone-400 uppercase">Stock</th>
                          <th className="px-6 py-4 text-xs font-bold text-stone-500 dark:text-stone-400 uppercase rounded-r-xl">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                        {analytics.lowStockProducts.map(p => (
                          <tr key={p.id}>
                            <td className="px-6 py-4 font-medium text-stone-900 dark:text-white">{p.title}</td>
                            <td className="px-6 py-4 text-stone-500 dark:text-stone-400 text-sm">{p.category}</td>
                            <td className="px-6 py-4 text-red-600 font-bold">{p.stock}</td>
                            <td className="px-6 py-4">
                              <button 
                                onClick={() => openEditModal(p)}
                                className="text-terracotta text-sm hover:underline font-medium"
                              >
                                Restock
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-stone-500 text-sm bg-green-50 dark:bg-green-900/20 p-4 rounded-xl border border-green-100 dark:border-green-800 text-green-700 dark:text-green-400 flex items-center">
                     <CheckCircle size={16} className="mr-2"/> All products are well stocked.
                  </p>
                )}
             </div>
          </div>
        )}

        {/* Other Tabs (Products, Users, Reviews) Remain same, just need re-rendering content... */}
        {/* Products Tab (Admin + Staff) */}
        {activeTab === 'products' && (
          <div className="animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
              <h1 className="text-2xl font-bold text-stone-900 dark:text-white">Product Management</h1>
              <button 
                onClick={openAddModal}
                className="bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 px-6 py-3 rounded-full flex items-center text-sm font-bold uppercase tracking-wider hover:bg-terracotta dark:hover:bg-stone-300 transition-colors shadow-lg"
              >
                <Plus size={18} className="mr-2" /> Add Product
              </button>
            </div>

            <div className="bg-white dark:bg-stone-900 rounded-2xl shadow-sm border border-stone-200 dark:border-stone-800 overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-stone-50 dark:bg-stone-800 border-b border-stone-200 dark:border-stone-800">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">Product</th>
                    <th className="px-6 py-4 text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">Category</th>
                    <th className="px-6 py-4 text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">Price</th>
                    <th className="px-6 py-4 text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">Stock</th>
                    <th className="px-6 py-4 text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors">
                      <td className="px-6 py-4 flex items-center gap-4">
                        <img src={product.image} alt="" className="w-12 h-12 object-cover rounded-lg bg-stone-200 dark:bg-stone-700 shadow-sm" />
                        <span className="font-medium text-stone-900 dark:text-white line-clamp-1">{product.title}</span>
                      </td>
                      <td className="px-6 py-4 text-stone-600 dark:text-stone-400">{product.category}</td>
                      <td className="px-6 py-4 text-stone-900 dark:text-white font-semibold">${product.price.toFixed(2)}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 text-xs font-bold rounded-full ${product.stock < 10 ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'}`}>
                          {product.stock}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <button 
                          onClick={() => openEditModal(product)}
                          className="p-2 text-stone-400 hover:text-stone-900 dark:hover:text-white hover:bg-stone-200 dark:hover:bg-stone-700 rounded-full transition-colors"
                          title="Edit"
                        >
                          <Edit2 size={18} />
                        </button>
                        {isAdmin && (
                          <button 
                            onClick={() => onDeleteProduct(product.id)} 
                            className="p-2 text-stone-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-full transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Users Tab (Admin Only) */}
        {activeTab === 'users' && isAdmin && (
          <div className="animate-in fade-in duration-300">
            <h1 className="text-2xl font-bold text-stone-900 dark:text-white mb-6">User Management</h1>
            <div className="bg-white dark:bg-stone-900 rounded-2xl shadow-sm border border-stone-200 dark:border-stone-800 overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-stone-50 dark:bg-stone-800 border-b border-stone-200 dark:border-stone-800">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">User</th>
                    <th className="px-6 py-4 text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">Role</th>
                    <th className="px-6 py-4 text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-stone-50 dark:hover:bg-stone-800">
                      <td className="px-6 py-4">
                        <div className="font-bold text-stone-900 dark:text-white">{u.name}</div>
                        <div className="text-sm text-stone-500 dark:text-stone-400">{u.email}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 text-xs font-bold rounded-full ${u.role === 'admin' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300' : u.role === 'staff' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' : 'bg-stone-100 text-stone-800 dark:bg-stone-700 dark:text-stone-300'}`}>
                          {u.role.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                         <span className={`px-3 py-1 text-xs font-bold rounded-full flex w-fit items-center gap-1 ${u.status === 'active' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'}`}>
                          {u.status === 'active' ? <CheckCircle size={12} /> : <XCircle size={12} />}
                          {u.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-3">
                         {u.role !== 'admin' && (
                           <>
                             <button 
                               onClick={() => alert(`Password reset email sent to ${u.email}`)}
                               className="text-stone-400 hover:text-stone-900 dark:hover:text-white text-sm font-medium transition-colors hover:underline"
                             >
                               Reset Password
                             </button>
                             <button 
                               onClick={() => onToggleUserStatus(u.id)}
                               className={`text-sm font-bold uppercase tracking-wide transition-colors px-3 py-1 rounded-full border ${u.status === 'active' ? 'text-red-500 border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20' : 'text-green-500 border-green-200 hover:bg-green-50 dark:hover:bg-green-900/20'}`}
                             >
                               {u.status === 'active' ? 'Block' : 'Unblock'}
                             </button>
                           </>
                         )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Reviews Tab (Admin Only) */}
        {activeTab === 'reviews' && isAdmin && (
          <div className="animate-in fade-in duration-300">
            <h1 className="text-2xl font-bold text-stone-900 dark:text-white mb-6">Review Moderation</h1>
            <div className="bg-white dark:bg-stone-900 rounded-2xl shadow-sm border border-stone-200 dark:border-stone-800 overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-stone-50 dark:bg-stone-800 border-b border-stone-200 dark:border-stone-800">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">Review</th>
                    <th className="px-6 py-4 text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">Rating</th>
                    <th className="px-6 py-4 text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                  {reviews.map((r) => (
                    <tr key={r.id} className="hover:bg-stone-50 dark:hover:bg-stone-800">
                      <td className="px-6 py-4 max-w-sm">
                        <div className="font-bold text-stone-900 dark:text-white">{r.title}</div>
                        <div className="text-sm text-stone-500 dark:text-stone-400 line-clamp-2">{r.text}</div>
                        <div className="text-xs text-terracotta mt-1">by {r.author}</div>
                      </td>
                      <td className="px-6 py-4 font-bold text-amber-500">
                        {r.rating} / 5
                      </td>
                      <td className="px-6 py-4">
                         <span className={`px-3 py-1 text-xs font-bold rounded-full ${r.status === 'approved' ? 'bg-green-100 text-green-800' : r.status === 'hidden' ? 'bg-stone-200 text-stone-700' : 'bg-yellow-100 text-yellow-800'}`}>
                          {r.status ? r.status.toUpperCase() : 'PENDING'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                         {r.status !== 'approved' && (
                           <button 
                             onClick={() => onUpdateReviewStatus(r.id, 'approved')}
                             className="p-2 bg-green-50 text-green-600 rounded-full hover:bg-green-100 transition-colors"
                             title="Approve"
                           >
                             <Check size={16} />
                           </button>
                         )}
                         {r.status !== 'hidden' && (
                           <button 
                             onClick={() => onUpdateReviewStatus(r.id, 'hidden')}
                             className="p-2 bg-stone-100 text-stone-600 rounded-full hover:bg-stone-200 transition-colors"
                             title="Hide"
                           >
                             <EyeOff size={16} />
                           </button>
                         )}
                         <button 
                           onClick={() => onDeleteReview(r.id)}
                           className="p-2 bg-red-50 text-red-500 rounded-full hover:bg-red-100 transition-colors"
                           title="Delete"
                         >
                           <Trash2 size={16} />
                         </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </main>

      {/* Product Modal Overlay */}
      {isProductModalOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-stone-900 rounded-3xl shadow-2xl w-full max-w-2xl p-8 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-stone-900 dark:text-white mb-6">
              {editingProduct ? 'Edit Product' : 'Add New Product'}
            </h2>
            <form onSubmit={handleProductSubmit} className="space-y-5">
              {/* Form fields same as before... */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-stone-700 dark:text-stone-300 mb-2">Title</label>
                  <input 
                    required
                    type="text" 
                    value={productForm.title}
                    onChange={e => setProductForm({...productForm, title: e.target.value})}
                    className="w-full border border-stone-200 dark:border-stone-700 px-4 py-3 rounded-xl focus:outline-none focus:border-terracotta focus:ring-4 focus:ring-terracotta/10 transition-all bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white"
                    placeholder="Product name"
                  />
                </div>
                <div>
                   <label className="block text-sm font-bold text-stone-700 dark:text-stone-300 mb-2">Category</label>
                    <select 
                      value={productForm.category}
                      onChange={e => setProductForm({...productForm, category: e.target.value})}
                      className="w-full border border-stone-200 dark:border-stone-700 px-4 py-3 rounded-xl focus:outline-none focus:border-terracotta focus:ring-4 focus:ring-terracotta/10 transition-all bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white"
                    >
                      <option>Tops</option>
                      <option>Bottoms</option>
                      <option>Footwear</option>
                      <option>Accessories</option>
                    </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-stone-700 dark:text-stone-300 mb-2">Price</label>
                  <input 
                    required
                    type="number" 
                    step="0.01"
                    value={productForm.price}
                    onChange={e => setProductForm({...productForm, price: e.target.value})}
                    className="w-full border border-stone-200 dark:border-stone-700 px-4 py-3 rounded-xl focus:outline-none focus:border-terracotta focus:ring-4 focus:ring-terracotta/10 transition-all bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white"
                    placeholder="0.00"
                  />
                </div>
                <div>
                   <label className="block text-sm font-bold text-stone-700 dark:text-stone-300 mb-2">Stock</label>
                  <input 
                    required
                    type="number" 
                    value={productForm.stock}
                    onChange={e => setProductForm({...productForm, stock: e.target.value})}
                    className="w-full border border-stone-200 dark:border-stone-700 px-4 py-3 rounded-xl focus:outline-none focus:border-terracotta focus:ring-4 focus:ring-terracotta/10 transition-all bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white"
                    placeholder="0"
                  />
                </div>
              </div>
              
              {/* Image Upload */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-bold text-stone-700 dark:text-stone-300">Product Images</label>
                  <span className="text-xs text-stone-500">{productForm.images.length}/5 uploaded</span>
                </div>
                
                <input 
                  type="file" 
                  ref={fileInputRef}
                  className="hidden"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleImageUpload}
                />

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-4">
                  {/* Image Previews */}
                  {productForm.images.map((img, index) => (
                    <div 
                      key={index}
                      className="relative group aspect-square rounded-xl overflow-hidden border border-stone-200 dark:border-stone-700 cursor-move"
                      draggable
                      onDragStart={(e) => handleDragStart(e, index)}
                      onDragEnter={(e) => handleDragEnter(e, index)}
                      onDragEnd={handleDragEnd}
                      onDragOver={(e) => e.preventDefault()}
                    >
                      <img src={img} alt={`Product ${index}`} className="w-full h-full object-cover" />
                      
                      {/* Drag overlay indicator */}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center pointer-events-none">
                         <Move className="text-white opacity-0 group-hover:opacity-100" size={24} />
                      </div>

                      {/* Remove Button */}
                      <button
                        type="button" 
                        onClick={() => handleRemoveImage(index)}
                        className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full shadow-md hover:bg-red-600 transition-colors z-10"
                      >
                        <X size={14} />
                      </button>
                      
                      {index === 0 && (
                        <div className="absolute bottom-0 left-0 right-0 bg-stone-900/70 text-white text-[10px] uppercase font-bold text-center py-1">
                          Main
                        </div>
                      )}
                    </div>
                  ))}

                  {/* Add Button */}
                  {productForm.images.length < 5 && (
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="aspect-square border-2 border-dashed border-stone-300 dark:border-stone-700 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-terracotta hover:bg-stone-50 dark:hover:bg-stone-800/50 transition-all group"
                    >
                      <Upload className="text-stone-400 group-hover:text-terracotta mb-2" size={24} />
                      <span className="text-xs font-bold text-stone-500 group-hover:text-terracotta">Add Image</span>
                    </div>
                  )}
                </div>
                <p className="text-xs text-stone-400">Supported formats: JPG, PNG, WEBP (Max 2MB). Drag images to reorder.</p>
              </div>

              <div>
                <label className="block text-sm font-bold text-stone-700 dark:text-stone-300 mb-2">Description</label>
                <textarea 
                  required
                  value={productForm.description}
                  onChange={e => setProductForm({...productForm, description: e.target.value})}
                  className="w-full border border-stone-200 dark:border-stone-700 px-4 py-3 rounded-xl focus:outline-none focus:border-terracotta focus:ring-4 focus:ring-terracotta/10 transition-all bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white h-32"
                  placeholder="Product description..."
                ></textarea>
              </div>
              
              <div className="flex justify-end space-x-4 mt-8 pt-6 border-t border-stone-100 dark:border-stone-800">
                <button 
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="px-6 py-3 text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white font-bold rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="bg-terracotta text-white px-8 py-3 rounded-full font-bold uppercase tracking-wider hover:bg-stone-900 dark:hover:bg-stone-100 dark:hover:text-stone-900 transition-colors shadow-lg"
                >
                  {editingProduct ? 'Update Product' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;