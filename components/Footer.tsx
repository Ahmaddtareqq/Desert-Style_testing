import React, { useState } from 'react';
import { Facebook, Instagram, Twitter } from 'lucide-react';

const Footer: React.FC = () => {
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

  return (
    <footer className="bg-stone-900 text-stone-400 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 border-b border-stone-800 pb-12 mb-12">
          
          <div className="space-y-4">
            <h3 className="text-white text-xl font-serif font-bold uppercase tracking-wider">Desert Style</h3>
            <p className="text-sm leading-relaxed max-w-xs">
              Ethically crafted essentials inspired by the vastness and warmth of arid landscapes. Designed for the modern wanderer.
            </p>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4 uppercase tracking-wide text-xs">Shop</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">New Arrivals</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Bestsellers</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Sustainable Line</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Accessories</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Gift Cards</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4 uppercase tracking-wide text-xs">Support</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Shipping & Returns</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Size Guide</a></li>
              <li><a href="#" className="hover:text-white transition-colors">FAQ</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4 uppercase tracking-wide text-xs">Newsletter</h4>
            <p className="text-sm mb-4">Subscribe for exclusive offers and desert tales.</p>
            <div className="flex flex-col">
              <div className="flex">
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSubscribe()}
                  placeholder="Your email" 
                  className="bg-stone-800 border-none text-white px-5 py-3 w-full focus:ring-1 focus:ring-terracotta outline-none text-sm placeholder-stone-500 rounded-l-full"
                />
                <button 
                  onClick={handleSubscribe}
                  className="bg-terracotta text-white px-5 py-3 text-sm font-medium hover:bg-white hover:text-stone-900 transition-colors rounded-r-full"
                >
                  Join
                </button>
              </div>
              
              {/* Feedback Message */}
              {subscribeStatus !== 'idle' && (
                <p className={`mt-2 text-xs font-medium animate-in fade-in slide-in-from-top-1 ${
                  subscribeStatus === 'success' ? 'text-green-500' : 'text-red-500'
                }`}>
                  {subscribeMessage}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center text-xs">
          <p>&copy; {new Date().getFullYear()} Desert Style Clothing. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-white transition-colors p-2 rounded-full hover:bg-stone-800"><Instagram size={20} /></a>
            <a href="#" className="hover:text-white transition-colors p-2 rounded-full hover:bg-stone-800"><Facebook size={20} /></a>
            <a href="#" className="hover:text-white transition-colors p-2 rounded-full hover:bg-stone-800"><Twitter size={20} /></a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
