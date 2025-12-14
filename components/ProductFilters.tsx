
import React, { useState } from 'react';
import { X, ChevronDown, ChevronUp, Check, RefreshCw } from 'lucide-react';

interface FilterState {
  categories: string[];
  priceRange: { min: number | ''; max: number | '' };
  colors: string[];
  sizes: string[];
  materials: string[];
  inStockOnly: boolean;
}

interface ProductFiltersProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  availableCategories: string[];
  availableColors: string[];
  availableMaterials: string[];
  availableSizes: string[];
  minPrice: number;
  maxPrice: number;
  isOpen: boolean;
  onClose: () => void;
}

const ProductFilters: React.FC<ProductFiltersProps> = ({
  filters,
  onFilterChange,
  availableCategories,
  availableColors,
  availableMaterials,
  availableSizes,
  minPrice,
  maxPrice,
  isOpen,
  onClose
}) => {
  const [expandedSections, setExpandedSections] = useState<{[key: string]: boolean}>({
    categories: true,
    price: true,
    colors: true,
    sizes: true,
    materials: true,
    availability: true
  });

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handleCategoryChange = (category: string) => {
    const newCategories = filters.categories.includes(category)
      ? filters.categories.filter(c => c !== category)
      : [...filters.categories, category];
    onFilterChange({ ...filters, categories: newCategories });
  };

  const handleColorChange = (color: string) => {
    const newColors = filters.colors.includes(color)
      ? filters.colors.filter(c => c !== color)
      : [...filters.colors, color];
    onFilterChange({ ...filters, colors: newColors });
  };

  const handleSizeChange = (size: string) => {
    const newSizes = filters.sizes.includes(size)
      ? filters.sizes.filter(s => s !== size)
      : [...filters.sizes, size];
    onFilterChange({ ...filters, sizes: newSizes });
  };

  const handleMaterialChange = (material: string) => {
    const newMaterials = filters.materials.includes(material)
      ? filters.materials.filter(m => m !== material)
      : [...filters.materials, material];
    onFilterChange({ ...filters, materials: newMaterials });
  };

  const clearAll = () => {
    onFilterChange({
      categories: [],
      priceRange: { min: '', max: '' },
      colors: [],
      sizes: [],
      materials: [],
      inStockOnly: false
    });
  };

  const getColorHex = (colorName: string) => {
    const colors: {[key: string]: string} = {
      'Beige': '#F5F5DC',
      'Terracotta': '#E2725B',
      'Black': '#000000',
      'White': '#FFFFFF',
      'Olive': '#808000',
      'Sand': '#C2B280',
      'Rust': '#B7410E',
      'Cream': '#FFFDD0',
      'Brown': '#A52A2A',
    };
    return colors[colorName] || '#CCCCCC';
  };

  return (
    <>
      {/* Mobile Backdrop */}
      <div 
        className={`fixed inset-0 bg-black/50 z-40 transition-opacity lg:hidden ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Filter Panel */}
      <div className={`
        fixed lg:static inset-y-0 left-0 w-[280px] z-50 flex flex-col h-full lg:h-auto
        bg-white dark:bg-stone-900 
        transform transition-transform duration-300 lg:transform-none 
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:border lg:border-stone-200 lg:dark:border-stone-800 lg:rounded-3xl lg:shadow-sm
        lg:bg-opacity-50 lg:backdrop-blur-xl
      `}>
        
        {/* Header */}
        <div className="p-5 border-b border-stone-100 dark:border-stone-800 flex justify-between items-center lg:hidden">
          <h2 className="font-serif font-bold text-lg text-stone-900 dark:text-white">Filters</h2>
          <button onClick={onClose} className="text-stone-500 hover:text-stone-900 dark:hover:text-white">
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Filters */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6 custom-scrollbar">
          
          {/* Categories */}
          <div className="border-b border-stone-100 dark:border-stone-800 pb-6 last:border-0">
            <button 
              onClick={() => toggleSection('categories')}
              className="flex justify-between items-center w-full text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100 mb-4 hover:text-terracotta transition-colors"
            >
              Category
              {expandedSections.categories ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            {expandedSections.categories && (
              <div className="space-y-2 animate-slide-up">
                {availableCategories.map(category => (
                  <label key={category} className="flex items-center cursor-pointer group">
                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center mr-3 transition-colors ${filters.categories.includes(category) ? 'bg-terracotta border-terracotta text-white' : 'border-stone-300 dark:border-stone-700 group-hover:border-stone-400'}`}>
                      {filters.categories.includes(category) && <Check size={10} strokeWidth={4} />}
                    </div>
                    <input 
                      type="checkbox" 
                      className="hidden"
                      checked={filters.categories.includes(category)}
                      onChange={() => handleCategoryChange(category)}
                    />
                    <span className={`text-sm transition-colors ${filters.categories.includes(category) ? 'font-medium text-stone-900 dark:text-white' : 'text-stone-600 dark:text-stone-400 group-hover:text-stone-900 dark:group-hover:text-stone-200'}`}>
                      {category}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Price Range */}
          <div className="border-b border-stone-100 dark:border-stone-800 pb-6 last:border-0">
            <button 
              onClick={() => toggleSection('price')}
              className="flex justify-between items-center w-full text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100 mb-4 hover:text-terracotta transition-colors"
            >
              Price
              {expandedSections.price ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            {expandedSections.price && (
              <div className="animate-slide-up space-y-4">
                <div className="flex items-center gap-3">
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-2.5 text-stone-400 text-xs font-medium">$</span>
                    <input 
                      type="number" 
                      placeholder={minPrice.toString()}
                      value={filters.priceRange.min}
                      onChange={(e) => onFilterChange({...filters, priceRange: { ...filters.priceRange, min: e.target.value ? Number(e.target.value) : '' }})}
                      className="w-full pl-6 pr-3 py-2 text-sm bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl focus:outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/10 transition-all"
                    />
                  </div>
                  <span className="text-stone-300">-</span>
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-2.5 text-stone-400 text-xs font-medium">$</span>
                    <input 
                      type="number" 
                      placeholder={maxPrice.toString()}
                      value={filters.priceRange.max}
                      onChange={(e) => onFilterChange({...filters, priceRange: { ...filters.priceRange, max: e.target.value ? Number(e.target.value) : '' }})}
                      className="w-full pl-6 pr-3 py-2 text-sm bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl focus:outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/10 transition-all"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Colors */}
          <div className="border-b border-stone-100 dark:border-stone-800 pb-6 last:border-0">
            <button 
              onClick={() => toggleSection('colors')}
              className="flex justify-between items-center w-full text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100 mb-4 hover:text-terracotta transition-colors"
            >
              Color
              {expandedSections.colors ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            {expandedSections.colors && (
              <div className="flex flex-wrap gap-3 animate-slide-up">
                {availableColors.map(color => (
                  <button
                    key={color}
                    onClick={() => handleColorChange(color)}
                    className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all hover:scale-110 shadow-sm ${filters.colors.includes(color) ? 'border-terracotta ring-2 ring-terracotta/20 scale-110' : 'border-stone-200 dark:border-stone-700'}`}
                    style={{ backgroundColor: getColorHex(color) }}
                    title={color}
                    aria-label={`Select ${color}`}
                  >
                    {filters.colors.includes(color) && <Check size={14} className={color === 'White' || color === 'Cream' || color === 'Beige' ? 'text-black' : 'text-white'} strokeWidth={3} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sizes */}
          <div className="border-b border-stone-100 dark:border-stone-800 pb-6 last:border-0">
             <button 
              onClick={() => toggleSection('sizes')}
              className="flex justify-between items-center w-full text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100 mb-4 hover:text-terracotta transition-colors"
            >
              Size
              {expandedSections.sizes ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            {expandedSections.sizes && (
              <div className="flex flex-wrap gap-2 animate-slide-up">
                {availableSizes.map(size => (
                  <button
                    key={size}
                    onClick={() => handleSizeChange(size)}
                    className={`min-w-[40px] px-3 py-2 text-xs font-bold border rounded-xl transition-all ${filters.sizes.includes(size) ? 'bg-stone-900 text-white border-stone-900 dark:bg-stone-100 dark:text-stone-900 shadow-md transform scale-105' : 'text-stone-600 bg-white dark:bg-stone-800 border-stone-200 hover:border-stone-400 dark:text-stone-400 dark:border-stone-700 dark:hover:border-stone-500 hover:bg-stone-50'}`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Materials */}
          <div className="border-b border-stone-100 dark:border-stone-800 pb-6 last:border-0">
            <button 
              onClick={() => toggleSection('materials')}
              className="flex justify-between items-center w-full text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100 mb-4 hover:text-terracotta transition-colors"
            >
              Material
              {expandedSections.materials ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            {expandedSections.materials && (
              <div className="space-y-2 animate-slide-up">
                 {availableMaterials.map(material => (
                  <label key={material} className="flex items-center cursor-pointer group">
                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center mr-3 transition-colors ${filters.materials.includes(material) ? 'bg-terracotta border-terracotta text-white' : 'border-stone-300 dark:border-stone-700 group-hover:border-stone-400'}`}>
                      {filters.materials.includes(material) && <Check size={10} strokeWidth={4} />}
                    </div>
                    <input 
                      type="checkbox" 
                      className="hidden"
                      checked={filters.materials.includes(material)}
                      onChange={() => handleMaterialChange(material)}
                    />
                    <span className={`text-sm transition-colors ${filters.materials.includes(material) ? 'font-medium text-stone-900 dark:text-white' : 'text-stone-600 dark:text-stone-400 group-hover:text-stone-900 dark:group-hover:text-stone-200'}`}>
                      {material}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Availability */}
          <div className="pb-6">
             <button 
              onClick={() => toggleSection('availability')}
              className="flex justify-between items-center w-full text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100 mb-4 hover:text-terracotta transition-colors"
            >
              Availability
              {expandedSections.availability ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            {expandedSections.availability && (
               <label className="flex items-center cursor-pointer group animate-slide-up bg-stone-50 dark:bg-stone-800 p-3 rounded-xl border border-stone-100 dark:border-stone-700 hover:border-stone-200 transition-colors">
                 <div className={`w-11 h-6 rounded-full p-1 transition-colors duration-300 ${filters.inStockOnly ? 'bg-terracotta' : 'bg-stone-300 dark:bg-stone-600'}`}>
                   <div className={`w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform duration-300 ${filters.inStockOnly ? 'translate-x-5' : 'translate-x-0'}`} />
                 </div>
                 <input 
                   type="checkbox" 
                   className="hidden"
                   checked={filters.inStockOnly}
                   onChange={() => onFilterChange({...filters, inStockOnly: !filters.inStockOnly})}
                 />
                 <span className="ml-3 text-stone-700 dark:text-stone-300 text-sm font-medium">In Stock Only</span>
               </label>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-5 border-t border-stone-100 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 lg:rounded-b-3xl">
          <button 
            onClick={clearAll}
            className="w-full flex items-center justify-center py-3 text-xs font-bold text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white transition-colors gap-2 mb-3 uppercase tracking-wider"
          >
            <RefreshCw size={12} /> Clear Filters
          </button>
          <button 
            onClick={onClose}
            className="w-full bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 py-3 rounded-xl font-bold uppercase tracking-wider text-sm lg:hidden shadow-lg"
          >
            View Results
          </button>
        </div>
      </div>
    </>
  );
};

export default ProductFilters;
