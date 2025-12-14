import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
  animationType?: 'scale' | 'slide';
}

const Modal: React.FC<ModalProps> = ({ 
  isOpen, 
  onClose, 
  title, 
  children,
  maxWidth = 'max-w-2xl',
  animationType = 'scale'
}) => {
  const [isRendered, setIsRendered] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsRendered(true);
      document.body.style.overflow = 'hidden';
    } else {
      // Delay unmounting to allow exit animation to play
      const timer = setTimeout(() => {
        setIsRendered(false);
        document.body.style.overflow = 'unset';
      }, 400); // Matches CSS animation duration
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Handle ESC key to close
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isRendered) return null;

  const backdropClass = isOpen ? 'animate-fade-in' : 'animate-fade-out';
  
  let contentClass = '';
  if (animationType === 'slide') {
    contentClass = isOpen ? 'animate-slide-up' : 'animate-slide-down';
  } else {
    // Default scale/zoom
    contentClass = isOpen ? 'animate-zoom-in' : 'animate-zoom-out';
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className={`absolute inset-0 bg-black/60 backdrop-blur-sm ${backdropClass}`}
        onClick={onClose}
      />
      
      {/* Content */}
      <div className={`relative bg-white dark:bg-stone-900 rounded-3xl shadow-2xl w-full ${maxWidth} max-h-[90vh] overflow-hidden flex flex-col ${contentClass}`}>
        {/* Header */}
        <div className="flex justify-between items-center p-6 bg-white/95 dark:bg-stone-900/95 backdrop-blur-md border-b border-stone-100 dark:border-stone-800 z-10">
          <h2 className="text-xl font-serif font-bold text-stone-900 dark:text-white">{title}</h2>
          <button 
            onClick={onClose}
            className="p-2 text-stone-400 hover:text-stone-900 dark:hover:text-white hover:bg-stone-100 dark:hover:bg-stone-800 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>
        
        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto custom-scrollbar">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;