import React, { useState, useEffect } from 'react';
import { ArrowLeft, Mail, Lock, User as UserIcon, Phone, Check, AlertCircle, Facebook } from 'lucide-react';

interface SignUpProps {
  onSignUp: (name: string, email: string, password: string, phone: string) => void;
  onSocialLogin: (provider: 'google' | 'facebook') => void;
  onNavigate: (view: string) => void;
}

const SignUp: React.FC<SignUpProps> = ({ onSignUp, onSocialLogin, onNavigate }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });
  
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<string | null>(null);

  // Real-time validation
  useEffect(() => {
    const newErrors: { [key: string]: string } = {};
    
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    // Phone validation: Allows optional + at start, then digits, spaces, dashes. Min 10 digits approx.
    const phoneDigits = formData.phone.replace(/\D/g, '');
    if (formData.phone && (phoneDigits.length < 10 || !/^[\d\s+\-()]+$/.test(formData.phone))) {
      newErrors.phone = "Please enter a valid phone number (min 10 digits)";
    }

    if (formData.password && formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (formData.confirmPassword && formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
  }, [formData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Final check before submit
    if (Object.keys(errors).length > 0) return;
    if (!formData.name || !formData.email || !formData.phone || !formData.password) {
      setErrors(prev => ({ ...prev, form: "All fields are required" }));
      return;
    }

    setIsLoading(true);

    // Simulate network delay
    setTimeout(() => {
      onSignUp(formData.name, formData.email, formData.password, formData.phone);
    }, 1000);
  };

  const handleSocialClick = (provider: 'google' | 'facebook') => {
    setSocialLoading(provider);
    setTimeout(() => {
      onSocialLogin(provider);
      setSocialLoading(null);
    }, 1000);
  };

  const getInputClass = (fieldName: string) => {
    const baseClass = "block w-full pl-12 pr-4 py-4 bg-stone-50 dark:bg-stone-800 border rounded-2xl text-stone-900 dark:text-white placeholder-stone-400 focus:outline-none focus:ring-2 focus:bg-white dark:focus:bg-stone-900 transition-all duration-300 shadow-sm";
    if (errors[fieldName]) {
      return `${baseClass} border-red-300 dark:border-red-800 focus:border-red-500 focus:ring-red-200`;
    }
    return `${baseClass} border-stone-200 dark:border-stone-700 focus:border-terracotta focus:ring-terracotta/20`;
  };

  return (
    <div className="min-h-screen bg-stone-100 dark:bg-stone-950 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-md w-full bg-white/90 dark:bg-stone-900/90 backdrop-blur-sm p-10 shadow-2xl rounded-3xl border border-stone-200 dark:border-stone-800 my-8">
        <div className="text-center mb-8">
          <button 
            onClick={() => onNavigate('home')}
            className="text-stone-400 hover:text-terracotta flex items-center justify-center mx-auto mb-6 transition-colors text-sm font-medium group"
          >
            <ArrowLeft size={16} className="mr-2 group-hover:-translate-x-1 transition-transform" /> Back to Store
          </button>
          <h2 className="text-3xl font-serif font-bold text-stone-900 dark:text-white tracking-tight">
            Join the Tribe
          </h2>
          <p className="mt-2 text-stone-500 dark:text-stone-400 text-sm">
            Create an account to start your journey
          </p>
        </div>
        
        <div className="mb-8">
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => handleSocialClick('google')}
              disabled={!!socialLoading || isLoading}
              className="flex items-center justify-center py-3 px-4 border border-stone-200 dark:border-stone-700 rounded-2xl shadow-sm bg-white dark:bg-stone-800 text-sm font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-50 dark:hover:bg-stone-700 hover:border-stone-300 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-stone-200 transition-all duration-200 disabled:opacity-70"
            >
              <svg className="h-5 w-5 mr-2" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              {socialLoading === 'google' ? 'Connecting...' : 'Google'}
            </button>

            <button
              onClick={() => handleSocialClick('facebook')}
              disabled={!!socialLoading || isLoading}
              className="flex items-center justify-center py-3 px-4 border border-transparent rounded-2xl shadow-sm bg-[#1877F2] text-sm font-medium text-white hover:bg-[#155ebd] focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-[#1877F2] transition-all duration-200 disabled:opacity-70"
            >
              <Facebook className="h-5 w-5 mr-2" fill="currentColor" />
              {socialLoading === 'facebook' ? 'Connecting...' : 'Facebook'}
            </button>
          </div>

          <div className="relative mt-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-stone-200 dark:border-stone-800"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white/90 dark:bg-stone-900/90 text-stone-500 dark:text-stone-400 font-medium">Or register with email</span>
            </div>
          </div>
        </div>
        
        <form className="space-y-5" onSubmit={handleSubmit}>
          
          {/* Full Name */}
          <div className="space-y-1">
            <div className="relative group">
              <div className={`absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors ${errors.name ? 'text-red-400' : 'text-stone-400 group-focus-within:text-terracotta'}`}>
                <UserIcon size={20} />
              </div>
              <input
                name="name"
                type="text"
                required
                value={formData.name}
                onChange={handleChange}
                className={getInputClass('name')}
                placeholder="Full Name"
              />
            </div>
          </div>
          
          {/* Email */}
          <div className="space-y-1">
            <div className="relative group">
              <div className={`absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors ${errors.email ? 'text-red-400' : 'text-stone-400 group-focus-within:text-terracotta'}`}>
                <Mail size={20} />
              </div>
              <input
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                className={getInputClass('email')}
                placeholder="Email address"
              />
            </div>
            {errors.email && <p className="text-xs text-red-500 ml-2">{errors.email}</p>}
          </div>

          {/* Phone */}
          <div className="space-y-1">
            <div className="relative group">
              <div className={`absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors ${errors.phone ? 'text-red-400' : 'text-stone-400 group-focus-within:text-terracotta'}`}>
                <Phone size={20} />
              </div>
              <input
                name="phone"
                type="tel"
                required
                value={formData.phone}
                onChange={handleChange}
                className={getInputClass('phone')}
                placeholder="Phone Number (e.g. +1 555 123 4567)"
              />
            </div>
             {errors.phone && <p className="text-xs text-red-500 ml-2">{errors.phone}</p>}
          </div>
          
          {/* Password */}
          <div className="space-y-1">
            <div className="relative group">
              <div className={`absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors ${errors.password ? 'text-red-400' : 'text-stone-400 group-focus-within:text-terracotta'}`}>
                <Lock size={20} />
              </div>
              <input
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={handleChange}
                className={getInputClass('password')}
                placeholder="Choose a password"
              />
            </div>
            {errors.password && <p className="text-xs text-red-500 ml-2">{errors.password}</p>}
          </div>

          {/* Confirm Password */}
          <div className="space-y-1">
            <div className="relative group">
              <div className={`absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors ${errors.confirmPassword ? 'text-red-400' : 'text-stone-400 group-focus-within:text-terracotta'}`}>
                <Check size={20} />
              </div>
              <input
                name="confirmPassword"
                type="password"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                className={getInputClass('confirmPassword')}
                placeholder="Confirm Password"
              />
            </div>
             {errors.confirmPassword && <p className="text-xs text-red-500 ml-2">{errors.confirmPassword}</p>}
          </div>

          {/* General Error */}
          {errors.form && (
            <div className="flex items-center justify-center gap-2 text-red-500 text-sm bg-red-50 dark:bg-red-900/20 py-3 px-4 rounded-xl border border-red-100 dark:border-red-900/30 animate-in fade-in">
              <AlertCircle size={16} />
              {errors.form}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading || Object.keys(errors).length > 0}
            className="w-full flex justify-center py-4 px-4 border border-transparent text-sm font-bold uppercase tracking-widest rounded-2xl text-white bg-stone-900 dark:bg-stone-100 dark:text-stone-900 hover:bg-terracotta dark:hover:bg-stone-300 shadow-lg hover:shadow-terracotta/30 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-terracotta transition-all duration-300 transform hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed mt-2"
          >
            {isLoading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>
        
        <div className="text-center mt-8">
          <p className="text-sm text-stone-600 dark:text-stone-400">
            Already have an account?{' '}
            <button 
              onClick={() => onNavigate('login')}
              className="font-bold text-terracotta hover:text-stone-900 dark:hover:text-stone-100 hover:underline transition-all"
            >
              Sign in
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignUp;