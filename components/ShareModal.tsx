
import React, { useState } from 'react';
import Modal from './Modal';
import { Product } from '../types';
import { Copy, Check, QrCode, Download, Link as LinkIcon, RefreshCw, AlertCircle, ArrowLeft } from 'lucide-react';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
}

const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, product }) => {
  const [isCopied, setIsCopied] = useState(false);
  const [view, setView] = useState<'main' | 'qr'>('main');
  const [isDownloading, setIsDownloading] = useState(false);
  const [imageError, setImageError] = useState(false);

  if (!product) return null;

  const productUrl = `${window.location.origin}?product=${product.id}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(productUrl)}`;

  const handleCopyLink = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(productUrl).then(() => {
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2500);
      }).catch(() => {
        alert("Manual copy required.");
      });
    } else {
      alert("Manual copy required.");
    }
  };

  const handleDownloadQr = async () => {
    setIsDownloading(true);
    try {
      const response = await fetch(qrUrl);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `qrcode-${product.id}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (e) {
      alert("Unable to download QR code.");
    } finally {
      setIsDownloading(false);
    }
  };

  const resetState = () => {
    setView('main');
    setIsCopied(false);
    setIsDownloading(false);
    setImageError(false);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => { onClose(); setTimeout(resetState, 300); }}
      title={view === 'qr' ? 'QR Code' : 'Share Product'}
      maxWidth="max-w-md"
      animationType="scale"
    >
      <div className="space-y-6">
        {/* Product Preview */}
        <div className="flex items-center gap-4 bg-stone-50 dark:bg-stone-800/50 p-3 rounded-xl border border-stone-100 dark:border-stone-800">
          <div className="w-16 h-20 bg-stone-200 dark:bg-stone-700 rounded-lg overflow-hidden flex-shrink-0">
            <img src={product.image} alt="" className="w-full h-full object-cover" />
          </div>
          <div>
            <h4 className="font-bold text-stone-900 dark:text-white text-sm line-clamp-1">{product.title}</h4>
            <p className="text-stone-500 dark:text-stone-400 text-xs">${product.price.toFixed(2)}</p>
          </div>
        </div>

        {view === 'main' ? (
          <div className="space-y-6 animate-in fade-in slide-in-from-left-4">
            
            {/* Copy Link Section */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider block">
                Product Link
              </label>
              <div className="flex bg-stone-100 dark:bg-stone-800 rounded-xl overflow-hidden border border-stone-200 dark:border-stone-700 focus-within:ring-2 focus-within:ring-terracotta/20 transition-all">
                <div className="pl-4 py-3 text-stone-400 flex items-center">
                  <LinkIcon size={16} />
                </div>
                <input 
                  type="text" 
                  readOnly 
                  value={productUrl}
                  className="flex-1 bg-transparent px-3 py-3 text-sm text-stone-600 dark:text-stone-300 outline-none w-full"
                />
              </div>
              
              <button 
                onClick={handleCopyLink}
                className={`w-full py-4 rounded-xl font-bold uppercase tracking-wider text-sm flex items-center justify-center gap-2 shadow-lg transition-all duration-300 ${
                  isCopied 
                    ? 'bg-green-500 text-white hover:bg-green-600' 
                    : 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:bg-terracotta dark:hover:bg-stone-300'
                }`}
              >
                {isCopied ? (
                  <>
                    <Check size={18} /> Copied!
                  </>
                ) : (
                  <>
                    <Copy size={18} /> Copy Link
                  </>
                )}
              </button>
              
              {isCopied && (
                <p className="text-center text-xs text-green-600 dark:text-green-400 font-medium animate-fade-in">
                  Product link copied! Share it anywhere.
                </p>
              )}
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-stone-200 dark:border-stone-800"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white dark:bg-stone-900 px-2 text-stone-400 font-medium">Or</span>
              </div>
            </div>

            {/* QR Code Option */}
            <button 
              onClick={() => setView('qr')}
              className="w-full py-3 border border-stone-200 dark:border-stone-700 rounded-xl flex items-center justify-center gap-2 text-stone-700 dark:text-stone-300 font-bold hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors group"
            >
              <QrCode size={18} className="text-stone-400 group-hover:text-stone-900 dark:group-hover:text-white transition-colors" /> 
              Generate QR Code
            </button>

          </div>
        ) : (
          <div className="flex flex-col items-center space-y-6 animate-in fade-in slide-in-from-right-4">
            {/* QR View */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-100 relative">
              {!imageError ? (
                <img 
                  src={qrUrl} 
                  alt="QR Code" 
                  className="w-48 h-48 object-contain"
                  onError={() => setImageError(true)} 
                />
              ) : (
                <div className="w-48 h-48 flex flex-col items-center justify-center text-red-400 bg-red-50 rounded-xl">
                  <AlertCircle size={32} className="mb-2" />
                  <span className="text-xs text-center px-2">Unable to generate QR code</span>
                </div>
              )}
            </div>
            
            <div className="w-full space-y-3">
              <button 
                onClick={handleDownloadQr}
                disabled={isDownloading || imageError}
                className="w-full py-3 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 rounded-xl font-bold uppercase tracking-wider text-sm flex items-center justify-center gap-2 hover:bg-terracotta dark:hover:bg-stone-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isDownloading ? <RefreshCw size={18} className="animate-spin" /> : <Download size={18} />}
                {isDownloading ? 'Downloading...' : 'Download Image'}
              </button>
              
              <button 
                onClick={() => setView('main')}
                className="w-full py-3 text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white font-medium flex items-center justify-center gap-2 transition-colors"
              >
                <ArrowLeft size={16} /> Back to Options
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default ShareModal;
    