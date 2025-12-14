import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, CreditCard, CheckCircle, Lock, AlertCircle, Search, ChevronDown } from 'lucide-react';
import { CartItem, User } from '../types';
import { COUNTRIES } from '../constants';

interface CheckoutProps {
  items: CartItem[];
  currentUser: User | null;
  onPlaceOrder: (shippingData: any, paymentData: any, total: number) => void;
  onNavigate: (view: string) => void;
  onLogin: () => void;
}

const Checkout: React.FC<CheckoutProps> = ({ items, currentUser, onPlaceOrder, onNavigate, onLogin }) => {
  const [step, setStep] = useState(1);
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [isProcessing, setIsProcessing] = useState(false);

  // Country Selection State
  const [isCountryOpen, setIsCountryOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  const countryDropdownRef = useRef<HTMLDivElement>(null);

  // Totals
  const subtotal = items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const taxRate = 0.08;
  const tax = subtotal * taxRate;
  const shippingCost = shippingMethod === 'express' ? 15.00 : 0.00;
  const total = subtotal + tax + shippingCost;

  // Form State
  const [formData, setFormData] = useState({
    firstName: currentUser ? currentUser.name.split(' ')[0] : '',
    lastName: currentUser ? currentUser.name.split(' ').slice(1).join(' ') : '',
    email: currentUser ? currentUser.email : '',
    address: '',
    city: '',
    zip: '',
    country: '',
    cardNumber: '',
    expiry: '',
    cvc: '',
    cardName: ''
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (countryDropdownRef.current && !countryDropdownRef.current.contains(event.target as Node)) {
        setIsCountryOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // Clear error for field
    if (errors[e.target.name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[e.target.name];
        return newErrors;
      });
    }
  };

  const handleCountrySelect = (country: string) => {
    setFormData({ ...formData, country });
    setIsCountryOpen(false);
    setCountrySearch('');
    
    // Clear error
    if (errors.country) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors.country;
        return newErrors;
      });
    }
  };

  const filteredCountries = COUNTRIES.filter(c => 
    c.toLowerCase().includes(countrySearch.toLowerCase())
  );

  const validateStep1 = () => {
    const newErrors: { [key: string]: string } = {};
    if (!formData.firstName) newErrors.firstName = "First name required";
    if (!formData.lastName) newErrors.lastName = "Last name required";
    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = "Valid email required";
    if (!formData.address) newErrors.address = "Address required";
    if (!formData.city) newErrors.city = "City required";
    if (!formData.zip) newErrors.zip = "Zip code required";
    if (!formData.country) newErrors.country = "Country required";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors: { [key: string]: string } = {};
    if (!formData.cardNumber || formData.cardNumber.replace(/\s/g, '').length < 16) newErrors.cardNumber = "Valid card number required";
    if (!formData.expiry) newErrors.expiry = "Expiry date required";
    if (!formData.cvc || formData.cvc.length < 3) newErrors.cvc = "Valid CVC required";
    if (!formData.cardName) newErrors.cardName = "Name on card required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (validateStep1()) setStep(2);
    } else if (step === 2) {
      if (validateStep2()) setStep(3);
    }
  };

  const handlePlaceOrder = () => {
    setIsProcessing(true);
    // Simulate API call
    setTimeout(() => {
      onPlaceOrder(
        {
          name: `${formData.firstName} ${formData.lastName}`,
          email: formData.email,
          address: `${formData.address}, ${formData.city} ${formData.zip}, ${formData.country}`
        },
        {
          method: 'Credit Card',
          last4: formData.cardNumber.slice(-4)
        },
        total
      );
    }, 1500);
  };

  // Only scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 py-12 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
           <button 
            onClick={() => onNavigate('cart')} 
            className="flex items-center text-stone-500 dark:text-stone-400 hover:text-terracotta transition-colors text-sm font-medium self-start md:self-auto"
          >
            <ArrowLeft size={16} className="mr-2" /> Back to Cart
          </button>
          <div className="flex items-center space-x-2 text-2xl font-serif font-bold text-stone-900 dark:text-white">
            <Lock size={20} className="text-terracotta" />
            <span>Secure Checkout</span>
          </div>
          <div className="w-20 hidden md:block"></div> {/* Spacer */}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Main Checkout Flow */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Login Prompt for Guest */}
            {!currentUser && (
              <div className="bg-stone-100 dark:bg-stone-900 p-4 rounded-xl flex justify-between items-center flex-wrap gap-4 border border-stone-200 dark:border-stone-800">
                <div className="flex items-center gap-3">
                  <AlertCircle className="text-terracotta" size={20} />
                  <p className="text-sm text-stone-600 dark:text-stone-300">Already have an account?</p>
                </div>
                <button 
                  onClick={onLogin}
                  className="text-terracotta text-sm font-bold hover:underline"
                >
                  Log in for faster checkout
                </button>
              </div>
            )}

            {/* Step 1: Shipping */}
            <div className={`bg-white dark:bg-stone-900 rounded-3xl shadow-sm border ${step === 1 ? 'border-terracotta ring-1 ring-terracotta/20' : 'border-stone-200 dark:border-stone-800'} overflow-visible transition-all duration-300`}>
              <div className="p-6 border-b border-stone-100 dark:border-stone-800 flex justify-between items-center bg-stone-50/50 dark:bg-stone-800/50 rounded-t-3xl">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${step > 1 ? 'bg-green-500 text-white' : step === 1 ? 'bg-terracotta text-white' : 'bg-stone-200 text-stone-500 dark:bg-stone-800 dark:text-stone-400'}`}>
                    {step > 1 ? <CheckCircle size={16} /> : '1'}
                  </div>
                  <h2 className="text-lg font-bold text-stone-900 dark:text-white">Shipping Information</h2>
                </div>
                {step > 1 && <button onClick={() => setStep(1)} className="text-xs font-bold text-stone-400 hover:text-stone-900 dark:hover:text-white uppercase">Edit</button>}
              </div>
              
              {step === 1 && (
                <div className="p-8 animate-in slide-in-from-top-2">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <label className="block text-sm font-bold text-stone-700 dark:text-stone-300 mb-2">First Name</label>
                      <input 
                        type="text" 
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 bg-stone-50 dark:bg-stone-800 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors.firstName ? 'border-red-300 focus:ring-red-200' : 'border-stone-200 dark:border-stone-700 focus:border-terracotta focus:ring-terracotta/10'}`}
                      />
                      {errors.firstName && <p className="text-xs text-red-500 mt-1">{errors.firstName}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-stone-700 dark:text-stone-300 mb-2">Last Name</label>
                      <input 
                        type="text" 
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 bg-stone-50 dark:bg-stone-800 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors.lastName ? 'border-red-300 focus:ring-red-200' : 'border-stone-200 dark:border-stone-700 focus:border-terracotta focus:ring-terracotta/10'}`}
                      />
                      {errors.lastName && <p className="text-xs text-red-500 mt-1">{errors.lastName}</p>}
                    </div>
                  </div>

                  <div className="mb-6">
                    <label className="block text-sm font-bold text-stone-700 dark:text-stone-300 mb-2">Email Address</label>
                    <input 
                      type="email" 
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 bg-stone-50 dark:bg-stone-800 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors.email ? 'border-red-300 focus:ring-red-200' : 'border-stone-200 dark:border-stone-700 focus:border-terracotta focus:ring-terracotta/10'}`}
                    />
                    {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                  </div>

                  <div className="mb-6">
                    <label className="block text-sm font-bold text-stone-700 dark:text-stone-300 mb-2">Address</label>
                    <input 
                      type="text" 
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      placeholder="Street address"
                      className={`w-full px-4 py-3 bg-stone-50 dark:bg-stone-800 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors.address ? 'border-red-300 focus:ring-red-200' : 'border-stone-200 dark:border-stone-700 focus:border-terracotta focus:ring-terracotta/10'}`}
                    />
                    {errors.address && <p className="text-xs text-red-500 mt-1">{errors.address}</p>}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div>
                      <label className="block text-sm font-bold text-stone-700 dark:text-stone-300 mb-2">City</label>
                      <input 
                        type="text" 
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 bg-stone-50 dark:bg-stone-800 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors.city ? 'border-red-300 focus:ring-red-200' : 'border-stone-200 dark:border-stone-700 focus:border-terracotta focus:ring-terracotta/10'}`}
                      />
                      {errors.city && <p className="text-xs text-red-500 mt-1">{errors.city}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-stone-700 dark:text-stone-300 mb-2">Zip Code</label>
                      <input 
                        type="text" 
                        name="zip"
                        value={formData.zip}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 bg-stone-50 dark:bg-stone-800 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors.zip ? 'border-red-300 focus:ring-red-200' : 'border-stone-200 dark:border-stone-700 focus:border-terracotta focus:ring-terracotta/10'}`}
                      />
                      {errors.zip && <p className="text-xs text-red-500 mt-1">{errors.zip}</p>}
                    </div>
                    
                    {/* Searchable Country Dropdown */}
                    <div ref={countryDropdownRef} className="relative">
                      <label className="block text-sm font-bold text-stone-700 dark:text-stone-300 mb-2">Country</label>
                      
                      <div 
                        onClick={() => setIsCountryOpen(!isCountryOpen)}
                        className={`w-full px-4 py-3 bg-stone-50 dark:bg-stone-800 border rounded-xl flex justify-between items-center cursor-pointer ${errors.country ? 'border-red-300 focus:ring-red-200' : 'border-stone-200 dark:border-stone-700 hover:border-stone-300 dark:hover:border-stone-600'}`}
                      >
                         <span className={formData.country ? 'text-stone-900 dark:text-white' : 'text-stone-400'}>
                           {formData.country || "Select Country"}
                         </span>
                         <ChevronDown size={16} className={`text-stone-500 transition-transform ${isCountryOpen ? 'rotate-180' : ''}`} />
                      </div>

                      {isCountryOpen && (
                        <div className="absolute z-50 left-0 right-0 mt-2 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl shadow-xl max-h-60 overflow-hidden flex flex-col animate-in fade-in slide-in-from-top-2">
                           <div className="p-2 border-b border-stone-100 dark:border-stone-800">
                             <div className="flex items-center px-3 py-2 bg-stone-50 dark:bg-stone-800 rounded-lg">
                               <Search size={14} className="text-stone-400 mr-2" />
                               <input 
                                 autoFocus
                                 type="text"
                                 placeholder="Search country..."
                                 value={countrySearch}
                                 onChange={(e) => setCountrySearch(e.target.value)}
                                 className="w-full bg-transparent text-sm outline-none text-stone-900 dark:text-white placeholder-stone-400"
                                 onClick={(e) => e.stopPropagation()}
                               />
                             </div>
                           </div>
                           <ul className="overflow-y-auto flex-1 p-1">
                             {filteredCountries.length > 0 ? (
                               filteredCountries.map((country) => (
                                 <li 
                                   key={country}
                                   onClick={() => handleCountrySelect(country)}
                                   className={`px-3 py-2 rounded-lg cursor-pointer text-sm transition-colors ${formData.country === country ? 'bg-terracotta/10 text-terracotta font-bold' : 'text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800'}`}
                                 >
                                   {country}
                                 </li>
                               ))
                             ) : (
                               <li className="px-4 py-3 text-sm text-stone-400 text-center">No countries found</li>
                             )}
                           </ul>
                        </div>
                      )}
                      
                      {errors.country && <p className="text-xs text-red-500 mt-1">{errors.country}</p>}
                    </div>
                  </div>
                  
                  <div className="flex justify-end">
                     <button 
                      onClick={handleNextStep}
                      className="bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 px-8 py-3 rounded-xl font-bold uppercase tracking-wider hover:bg-terracotta dark:hover:bg-stone-300 transition-colors shadow-lg"
                     >
                       Continue to Payment
                     </button>
                  </div>
                </div>
              )}
            </div>

            {/* Step 2: Payment & Delivery */}
            <div className={`bg-white dark:bg-stone-900 rounded-3xl shadow-sm border ${step === 2 ? 'border-terracotta ring-1 ring-terracotta/20' : 'border-stone-200 dark:border-stone-800'} overflow-hidden transition-all duration-300`}>
              <div className="p-6 border-b border-stone-100 dark:border-stone-800 flex justify-between items-center bg-stone-50/50 dark:bg-stone-800/50">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${step > 2 ? 'bg-green-500 text-white' : step === 2 ? 'bg-terracotta text-white' : 'bg-stone-200 text-stone-500 dark:bg-stone-800 dark:text-stone-400'}`}>
                    {step > 2 ? <CheckCircle size={16} /> : '2'}
                  </div>
                  <h2 className="text-lg font-bold text-stone-900 dark:text-white">Delivery & Payment</h2>
                </div>
                {step > 2 && <button onClick={() => setStep(2)} className="text-xs font-bold text-stone-400 hover:text-stone-900 dark:hover:text-white uppercase">Edit</button>}
              </div>

              {step === 2 && (
                <div className="p-8 animate-in slide-in-from-top-2">
                  
                  {/* Delivery Method */}
                  <div className="mb-8">
                    <label className="block text-sm font-bold text-stone-700 dark:text-stone-300 mb-4">Delivery Method</label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div 
                        className={`border rounded-xl p-4 cursor-pointer transition-all ${shippingMethod === 'standard' ? 'border-terracotta bg-terracotta/5' : 'border-stone-200 dark:border-stone-700 hover:border-stone-300'}`}
                        onClick={() => setShippingMethod('standard')}
                      >
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-bold text-stone-900 dark:text-white text-sm">Standard Shipping</span>
                          <span className="text-sm font-bold text-green-600">Free</span>
                        </div>
                        <p className="text-xs text-stone-500 dark:text-stone-400">5-7 business days</p>
                      </div>
                      
                      <div 
                        className={`border rounded-xl p-4 cursor-pointer transition-all ${shippingMethod === 'express' ? 'border-terracotta bg-terracotta/5' : 'border-stone-200 dark:border-stone-700 hover:border-stone-300'}`}
                        onClick={() => setShippingMethod('express')}
                      >
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-bold text-stone-900 dark:text-white text-sm">Express Shipping</span>
                          <span className="text-sm font-bold text-stone-900 dark:text-white">$15.00</span>
                        </div>
                        <p className="text-xs text-stone-500 dark:text-stone-400">1-3 business days</p>
                      </div>
                    </div>
                  </div>

                  {/* Payment Info */}
                  <div className="mb-8">
                     <label className="block text-sm font-bold text-stone-700 dark:text-stone-300 mb-4">Payment Details</label>
                     <div className="space-y-4">
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-stone-400">
                            <CreditCard size={20} />
                          </div>
                          <input 
                            type="text" 
                            name="cardNumber"
                            value={formData.cardNumber}
                            onChange={handleInputChange}
                            placeholder="Card Number"
                            maxLength={19}
                            className={`w-full pl-12 pr-4 py-3 bg-stone-50 dark:bg-stone-800 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors.cardNumber ? 'border-red-300 focus:ring-red-200' : 'border-stone-200 dark:border-stone-700 focus:border-terracotta focus:ring-terracotta/10'}`}
                          />
                          {errors.cardNumber && <p className="text-xs text-red-500 mt-1">{errors.cardNumber}</p>}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                             <input 
                              type="text" 
                              name="expiry"
                              value={formData.expiry}
                              onChange={handleInputChange}
                              placeholder="MM/YY"
                              maxLength={5}
                              className={`w-full px-4 py-3 bg-stone-50 dark:bg-stone-800 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors.expiry ? 'border-red-300 focus:ring-red-200' : 'border-stone-200 dark:border-stone-700 focus:border-terracotta focus:ring-terracotta/10'}`}
                            />
                            {errors.expiry && <p className="text-xs text-red-500 mt-1">{errors.expiry}</p>}
                          </div>
                          <div>
                             <input 
                              type="text" 
                              name="cvc"
                              value={formData.cvc}
                              onChange={handleInputChange}
                              placeholder="CVC"
                              maxLength={4}
                              className={`w-full px-4 py-3 bg-stone-50 dark:bg-stone-800 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors.cvc ? 'border-red-300 focus:ring-red-200' : 'border-stone-200 dark:border-stone-700 focus:border-terracotta focus:ring-terracotta/10'}`}
                            />
                            {errors.cvc && <p className="text-xs text-red-500 mt-1">{errors.cvc}</p>}
                          </div>
                        </div>

                        <div>
                           <input 
                            type="text" 
                            name="cardName"
                            value={formData.cardName}
                            onChange={handleInputChange}
                            placeholder="Name on Card"
                            className={`w-full px-4 py-3 bg-stone-50 dark:bg-stone-800 border rounded-xl focus:outline-none focus:ring-2 transition-all ${errors.cardName ? 'border-red-300 focus:ring-red-200' : 'border-stone-200 dark:border-stone-700 focus:border-terracotta focus:ring-terracotta/10'}`}
                          />
                          {errors.cardName && <p className="text-xs text-red-500 mt-1">{errors.cardName}</p>}
                        </div>
                     </div>
                  </div>

                  <div className="flex justify-between">
                     <button 
                      onClick={() => setStep(1)}
                      className="px-6 py-3 text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white font-medium"
                     >
                       Back
                     </button>
                     <button 
                      onClick={handleNextStep}
                      className="bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 px-8 py-3 rounded-xl font-bold uppercase tracking-wider hover:bg-terracotta dark:hover:bg-stone-300 transition-colors shadow-lg"
                     >
                       Review Order
                     </button>
                  </div>
                </div>
              )}
            </div>

            {/* Step 3: Review */}
            <div className={`bg-white dark:bg-stone-900 rounded-3xl shadow-sm border ${step === 3 ? 'border-terracotta ring-1 ring-terracotta/20' : 'border-stone-200 dark:border-stone-800'} overflow-hidden transition-all duration-300`}>
              <div className="p-6 border-b border-stone-100 dark:border-stone-800 flex justify-between items-center bg-stone-50/50 dark:bg-stone-800/50">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${step === 3 ? 'bg-terracotta text-white' : 'bg-stone-200 text-stone-500 dark:bg-stone-800 dark:text-stone-400'}`}>
                    3
                  </div>
                  <h2 className="text-lg font-bold text-stone-900 dark:text-white">Review & Order</h2>
                </div>
              </div>

              {step === 3 && (
                <div className="p-8 animate-in slide-in-from-top-2">
                  <div className="bg-stone-50 dark:bg-stone-800/50 rounded-xl p-6 mb-8 text-sm">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div>
                         <h4 className="font-bold text-stone-900 dark:text-white mb-2 uppercase text-xs tracking-wider">Shipping To</h4>
                         <p className="text-stone-600 dark:text-stone-300">{formData.firstName} {formData.lastName}</p>
                         <p className="text-stone-600 dark:text-stone-300">{formData.address}</p>
                         <p className="text-stone-600 dark:text-stone-300">{formData.city}, {formData.zip}</p>
                         <p className="text-stone-600 dark:text-stone-300">{formData.country}</p>
                       </div>
                       <div>
                         <h4 className="font-bold text-stone-900 dark:text-white mb-2 uppercase text-xs tracking-wider">Payment Method</h4>
                         <div className="flex items-center gap-2 text-stone-600 dark:text-stone-300">
                           <CreditCard size={16} />
                           <span>Ending in •••• {formData.cardNumber.slice(-4)}</span>
                         </div>
                         <p className="text-stone-600 dark:text-stone-300 mt-2">Exp: {formData.expiry}</p>
                       </div>
                     </div>
                  </div>

                  <div className="flex justify-between items-center">
                     <button 
                      onClick={() => setStep(2)}
                      className="px-6 py-3 text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white font-medium"
                      disabled={isProcessing}
                     >
                       Back
                     </button>
                     <button 
                      onClick={handlePlaceOrder}
                      disabled={isProcessing}
                      className="bg-terracotta text-white px-10 py-4 rounded-xl font-bold uppercase tracking-wider hover:bg-stone-900 dark:hover:bg-stone-100 dark:hover:text-stone-900 transition-colors shadow-lg disabled:opacity-70 disabled:cursor-not-allowed flex items-center"
                     >
                       {isProcessing ? 'Processing...' : 'Place Order'}
                     </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar Summary */}
          <div className="lg:col-span-4">
            <div className="bg-white dark:bg-stone-900 p-8 shadow-xl border border-stone-100 dark:border-stone-800 rounded-3xl sticky top-24">
              <h2 className="text-xl font-serif font-bold text-stone-900 dark:text-stone-100 mb-6 pb-4 border-b border-stone-100 dark:border-stone-800">Order Summary</h2>
              
              <div className="space-y-4 max-h-60 overflow-y-auto pr-2 mb-6 custom-scrollbar">
                {items.map(item => (
                  <div key={item.uniqueId} className="flex gap-4 mb-4">
                    <div className="w-16 h-20 bg-stone-200 dark:bg-stone-800 rounded-lg overflow-hidden flex-shrink-0">
                       <img src={item.product.image} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-sm font-bold text-stone-900 dark:text-white line-clamp-1">{item.product.title}</h4>
                      <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">Size: {item.selectedSize} | Qty: {item.quantity}</p>
                      <p className="text-sm font-medium text-stone-900 dark:text-white mt-1">${(item.product.price * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3 mb-6 pt-4 border-t border-stone-100 dark:border-stone-800">
                <div className="flex justify-between text-stone-600 dark:text-stone-400 text-sm">
                  <span>Subtotal</span>
                  <span className="font-medium">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-stone-600 dark:text-stone-400 text-sm">
                  <span>Tax (8%)</span>
                  <span className="font-medium">${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-stone-600 dark:text-stone-400 text-sm">
                  <span>Shipping</span>
                  <span className={`font-medium ${shippingCost === 0 ? 'text-green-600' : ''}`}>
                    {shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(2)}`}
                  </span>
                </div>
              </div>
              
              <div className="flex justify-between items-center pt-6 border-t border-stone-100 dark:border-stone-800">
                <span className="text-lg font-bold text-stone-900 dark:text-stone-100">Total</span>
                <span className="text-2xl font-bold text-terracotta">${total.toFixed(2)}</span>
              </div>
              
              <div className="mt-6 flex items-center justify-center gap-2 text-stone-400">
                <Lock size={14} />
                <span className="text-xs">Secure SSL Encryption</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Checkout;