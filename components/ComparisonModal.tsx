
import React from 'react';
import { Product } from '../types';
import Modal from './Modal';
import { X, ShoppingBag, Check } from 'lucide-react';

interface ComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onRemove: (id: string) => void;
  onAddToCart: (product: Product) => void;
}

const ComparisonModal: React.FC<ComparisonModalProps> = ({ 
  isOpen, 
  onClose, 
  products, 
  onRemove,
  onAddToCart
}) => {
  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Compare Products"
      maxWidth="max-w-6xl"
      animationType="slide"
    >
      {products.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-stone-500 dark:text-stone-400">No products selected for comparison.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr>
                <th className="p-4 bg-stone-50 dark:bg-stone-800/50 min-w-[150px]"></th>
                {products.map(product => (
                  <th key={product.id} className="p-4 min-w-[200px] relative">
                    <button 
                      onClick={() => onRemove(product.id)}
                      className="absolute top-2 right-2 text-stone-400 hover:text-red-500 transition-colors p-1"
                      aria-label="Remove from comparison"
                    >
                      <X size={16} />
                    </button>
                    <div className="aspect-[3/4] rounded-lg overflow-hidden mb-3 bg-stone-100 dark:bg-stone-800">
                      <img src={product.image} alt={product.title} className="w-full h-full object-cover" />
                    </div>
                    <h3 className="font-bold text-stone-900 dark:text-white text-sm line-clamp-2 mb-1">{product.title}</h3>
                    <p className="text-stone-900 dark:text-white font-bold">${product.price.toFixed(2)}</p>
                    <button 
                      onClick={() => onAddToCart(product)}
                      className="mt-3 w-full bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 py-2 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-terracotta dark:hover:bg-stone-300 transition-colors"
                    >
                      Add to Cart
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-stone-800 text-sm">
              <tr>
                <td className="p-4 font-bold text-stone-500 dark:text-stone-400 bg-stone-50 dark:bg-stone-800/50">Category</td>
                {products.map(product => (
                  <td key={product.id} className="p-4 text-stone-700 dark:text-stone-300">{product.category}</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-bold text-stone-500 dark:text-stone-400 bg-stone-50 dark:bg-stone-800/50">Material</td>
                {products.map(product => (
                  <td key={product.id} className="p-4 text-stone-700 dark:text-stone-300">{product.material || 'N/A'}</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-bold text-stone-500 dark:text-stone-400 bg-stone-50 dark:bg-stone-800/50">Color</td>
                {products.map(product => (
                  <td key={product.id} className="p-4 text-stone-700 dark:text-stone-300">{product.color || 'N/A'}</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-bold text-stone-500 dark:text-stone-400 bg-stone-50 dark:bg-stone-800/50">Availability</td>
                {products.map(product => (
                  <td key={product.id} className="p-4">
                    {product.stock > 0 ? (
                      <span className="text-green-600 dark:text-green-400 font-medium flex items-center">
                        <Check size={14} className="mr-1" /> In Stock
                      </span>
                    ) : (
                      <span className="text-red-500 font-medium">Out of Stock</span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-bold text-stone-500 dark:text-stone-400 bg-stone-50 dark:bg-stone-800/50">Details</td>
                {products.map(product => (
                  <td key={product.id} className="p-4 text-stone-700 dark:text-stone-300 align-top">
                    <ul className="list-disc list-inside space-y-1 text-xs">
                      {product.details.slice(0, 3).map((detail, i) => (
                        <li key={i}>{detail}</li>
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </Modal>
  );
};

export default ComparisonModal;
