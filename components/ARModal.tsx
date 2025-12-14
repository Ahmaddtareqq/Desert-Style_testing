
import React from 'react';
import Modal from './Modal';
import { Camera, RefreshCw, X } from 'lucide-react';
import { Product } from '../types';

interface ARModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
}

const ARModal: React.FC<ARModalProps> = ({ isOpen, onClose, product }) => {
  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="AR Try-On"
      maxWidth="max-w-4xl"
      animationType="scale"
    >
      <div className="relative aspect-[3/4] md:aspect-video w-full bg-stone-900 rounded-2xl overflow-hidden flex items-center justify-center">
        {/* Simulated Camera Feed */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/20 z-10" />
        
        {/* Placeholder for camera feed */}
        <img 
          src="https://picsum.photos/seed/face_model/1200/800" 
          alt="Camera Feed" 
          className="absolute inset-0 w-full h-full object-cover opacity-60"
        />
        
        {/* Overlay Product */}
        <div className="relative z-20 w-48 md:w-64 animate-fade-in drop-shadow-2xl">
          <img 
            src={product.image} 
            alt={product.title} 
            className="w-full h-full object-contain filter drop-shadow-lg"
          />
        </div>

        {/* UI Controls */}
        <div className="absolute bottom-8 inset-x-0 z-30 flex justify-center items-center gap-8">
          <button className="p-3 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/40 transition-colors">
            <RefreshCw size={24} />
          </button>
          <button className="w-16 h-16 border-4 border-white rounded-full flex items-center justify-center hover:bg-white/20 transition-colors">
            <div className="w-12 h-12 bg-white rounded-full" />
          </button>
          <button 
            onClick={onClose}
            className="p-3 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/40 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="absolute top-4 left-4 z-30 bg-black/50 backdrop-blur-md px-3 py-1 rounded-full text-white text-xs font-bold uppercase tracking-wider">
          Live Preview
        </div>
      </div>
      <p className="text-center text-stone-500 text-sm mt-4">
        Move your device to adjust the placement. Ensure good lighting for best results.
      </p>
    </Modal>
  );
};

export default ARModal;
