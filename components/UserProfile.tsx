
import React, { useState, useRef, useEffect } from 'react';
import { User } from '../types';
import { Camera, Check, Save, User as UserIcon, Mail, Phone, Lock, AlertCircle, Award, TrendingUp } from 'lucide-react';

interface UserProfileProps {
  user: User;
  onUpdateProfile: (updatedUser: User) => void;
}

const UserProfile: React.FC<UserProfileProps> = ({ user, onUpdateProfile }) => {
  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    password: user.password || '',
  });
  
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [profileImage, setProfileImage] = useState(user.profileImage || '');
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Loyalty Logic
  const points = user.loyaltyPoints || 0;
  let tier = 'Nomad';
  let nextTier = 'Explorer';
  let progress = (points / 500) * 100;
  let pointsNeeded = 500 - points;

  if (points >= 2000) {
    tier = 'Legend';
    nextTier = 'Max Level';
    progress = 100;
    pointsNeeded = 0;
  } else if (points >= 500) {
    tier = 'Explorer';
    nextTier = 'Legend';
    progress = ((points - 500) / 1500) * 100;
    pointsNeeded = 2000 - points;
  }

  // Real-time validation
  useEffect(() => {
    if (!isDirty) return; // Don't show errors before user starts typing/interacting

    const newErrors: { [key: string]: string } = {};

    if (!formData.name.trim()) {
      newErrors.name = "Full name is required";
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    const phoneDigits = formData.phone.replace(/\D/g, '');
    if (formData.phone && (phoneDigits.length < 10 || !/^[\d\s+\-()]+$/.test(formData.phone))) {
      newErrors.phone = "Phone number must be at least 10 digits";
    }

    if (formData.password && formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    setErrors(newErrors);
  }, [formData, isDirty]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setIsDirty(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const imageUrl = URL.createObjectURL(file);
      setProfileImage(imageUrl);
      setIsDirty(true);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsDirty(true);
    
    // Check for errors
    const hasErrors = Object.keys(errors).length > 0;
    if (hasErrors || !formData.name || !formData.email) {
      setMessage({ type: 'error', text: 'Please fix the errors before saving.' });
      return;
    }

    onUpdateProfile({
      ...user,
      ...formData,
      profileImage
    });

    setMessage({ type: 'success', text: 'Profile updated successfully!' });
    setTimeout(() => setMessage(null), 3000);
  };

  const getInputClass = (fieldName: string) => {
    const baseClass = "w-full pl-11 pr-4 py-3.5 bg-stone-50 dark:bg-stone-800 border rounded-xl text-stone-900 dark:text-white placeholder-stone-400 focus:outline-none focus:ring-4 transition-all duration-300";
    if (errors[fieldName]) {
      return `${baseClass} border-red-300 dark:border-red-800 focus:border-red-500 focus:ring-red-100 dark:focus:ring-red-900/30`;
    }
    return `${baseClass} border-stone-200 dark:border-stone-700 focus:border-terracotta focus:ring-terracotta/10 hover:border-stone-300 dark:hover:border-stone-600`;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-stone-900 dark:text-white">My Profile</h1>
        <p className="text-stone-500 dark:text-stone-400 mt-2">Manage your account details and preferences.</p>
      </div>
      
      {/* Loyalty Card */}
      <div className="bg-gradient-to-r from-stone-800 to-stone-900 text-white rounded-3xl shadow-xl overflow-hidden mb-10 relative">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Award size={180} />
        </div>
        <div className="p-8 md:p-10 relative z-10">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="text-sm uppercase tracking-widest opacity-80 mb-1">Desert Rewards</h3>
              <h2 className="text-3xl font-serif font-bold">{tier} Status</h2>
            </div>
            <div className="text-right">
              <span className="text-4xl font-bold text-terracotta">{points}</span>
              <p className="text-xs uppercase tracking-wide opacity-80">Points</p>
            </div>
          </div>
          
          <div className="mb-2">
            <div className="flex justify-between text-xs font-bold uppercase tracking-wider mb-2">
              <span>{tier}</span>
              <span>{nextTier}</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-3">
              <div 
                className="bg-terracotta h-3 rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            {pointsNeeded > 0 && (
              <p className="text-xs mt-3 opacity-80 flex items-center">
                <TrendingUp size={14} className="mr-1" />
                {pointsNeeded} points needed to reach {nextTier}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-stone-900 rounded-3xl shadow-xl border border-stone-100 dark:border-stone-800 overflow-hidden transition-colors duration-300">
        <div className="p-8 md:p-10">
          <form onSubmit={handleSubmit} className="space-y-10">
            
            {/* Profile Image Section */}
            <div className="flex flex-col items-center sm:flex-row sm:items-center gap-8 pb-8 border-b border-stone-100 dark:border-stone-800">
              <div 
                className="relative group cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-stone-100 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 shadow-inner transition-transform duration-300 group-hover:scale-105 group-hover:border-terracotta/30">
                  {profileImage ? (
                    <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-stone-300 dark:text-stone-600">
                      <UserIcon size={48} />
                    </div>
                  )}
                </div>
                
                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <Camera className="text-white" size={24} />
                </div>
                
                {/* Floating Edit Button (Mobile/Always visible indicator) */}
                <div className="absolute bottom-1 right-1 p-2 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 rounded-full shadow-lg border-2 border-white dark:border-stone-800 group-hover:bg-terracotta dark:group-hover:bg-terracotta transition-colors">
                  <Camera size={14} />
                </div>
                
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageUpload} 
                  className="hidden" 
                  accept="image/*"
                />
              </div>
              
              <div className="text-center sm:text-left flex-1">
                <h3 className="text-xl font-bold text-stone-900 dark:text-white mb-1">{user.name}</h3>
                <p className="text-stone-500 dark:text-stone-400 text-sm mb-3">{user.role === 'admin' ? 'Administrator' : 'Valued Customer'}</p>
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-stone-400 dark:text-stone-500 uppercase tracking-wide">Profile Photo</span>
                  <p className="text-xs text-stone-400 dark:text-stone-500">Recommended: Square JPG/PNG, max 2MB.</p>
                </div>
              </div>
            </div>

            {/* Input Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
              
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-stone-700 dark:text-stone-300 ml-1">Full Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-stone-400">
                    <UserIcon size={18} />
                  </div>
                  <input
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleChange}
                    className={getInputClass('name')}
                    placeholder="Enter your full name"
                  />
                </div>
                {errors.name && <p className="text-xs text-red-500 ml-1 flex items-center"><AlertCircle size={12} className="mr-1"/>{errors.name}</p>}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-stone-700 dark:text-stone-300 ml-1">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-stone-400">
                    <Mail size={18} />
                  </div>
                  <input
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={getInputClass('email')}
                    placeholder="Enter your email"
                  />
                </div>
                {errors.email && <p className="text-xs text-red-500 ml-1 flex items-center"><AlertCircle size={12} className="mr-1"/>{errors.email}</p>}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-stone-700 dark:text-stone-300 ml-1">Phone Number</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-stone-400">
                    <Phone size={18} />
                  </div>
                  <input
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+1 (555) 000-0000"
                    className={getInputClass('phone')}
                  />
                </div>
                {errors.phone && <p className="text-xs text-red-500 ml-1 flex items-center"><AlertCircle size={12} className="mr-1"/>{errors.phone}</p>}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-stone-700 dark:text-stone-300 ml-1">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-stone-400">
                    <Lock size={18} />
                  </div>
                  <input
                    name="password"
                    type="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Update your password"
                    className={getInputClass('password')}
                  />
                </div>
                {errors.password && <p className="text-xs text-red-500 ml-1 flex items-center"><AlertCircle size={12} className="mr-1"/>{errors.password}</p>}
              </div>
            </div>

            {/* Status Message */}
            {message && (
              <div className={`p-4 rounded-xl flex items-center animate-in fade-in slide-in-from-top-2 ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800' : 'bg-red-50 text-red-700 border border-red-100 dark:bg-red-900/20 dark:text-red-300 dark:border-red-800'}`}>
                {message.type === 'success' ? <Check size={20} className="mr-3 flex-shrink-0" /> : <AlertCircle size={20} className="mr-3 flex-shrink-0" />}
                <span className="font-medium">{message.text}</span>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-end pt-6 border-t border-stone-100 dark:border-stone-800">
              <button
                type="submit"
                className="w-full sm:w-auto flex items-center justify-center px-8 py-4 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 font-bold rounded-2xl hover:bg-terracotta dark:hover:bg-stone-300 transition-all duration-300 shadow-lg hover:shadow-terracotta/30 hover:-translate-y-0.5 active:scale-95"
              >
                <Save size={18} className="mr-2" /> Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
