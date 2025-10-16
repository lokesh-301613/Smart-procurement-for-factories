import React from 'react';
import { Material } from '../lib/supabase';
import { ArrowLeft, Filter, MapPin, Award, Package, ShoppingCart } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

interface MaterialListProps {
  materials: Material[];
  category: string;
  filters: {
    priceMin: string;
    priceMax: string;
    location: string;
    quality: string;
  };
  onFilterChange: (filters: any) => void;
  onBack: () => void;
  onSelectMaterial: (material: Material) => void;
}

export const MaterialList: React.FC<MaterialListProps> = ({
  materials,
  category,
  filters,
  onFilterChange,
  onBack,
  onSelectMaterial,
}) => {
  const { user } = useAuth();
  const [showFilters, setShowFilters] = React.useState(false);
  const [addingToCart, setAddingToCart] = React.useState<string | null>(null);

  const qualities = ['Standard', 'High Grade', 'Premium', 'Industrial Grade'];
  const locations = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Pune', 'Kolkata', 'Hyderabad', 'Ahmedabad'];

  const addToCart = async (material: Material) => {
    if (!user) return;

    setAddingToCart(material.id);
    try {
      const { data: existing } = await supabase
        .from('cart_items')
        .select('*')
        .eq('user_id', user.id)
        .eq('material_id', material.id)
        .maybeSingle();

      if (existing) {
        await supabase
          .from('cart_items')
          .update({ quantity: existing.quantity + 1 })
          .eq('id', existing.id);
      } else {
        await supabase
          .from('cart_items')
          .insert([{
            user_id: user.id,
            material_id: material.id,
            quantity: 1,
          }]);
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
    } finally {
      setAddingToCart(null);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
          <h2 className="text-3xl font-bold text-white">{category}</h2>
        </div>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg transition-colors"
        >
          <Filter className="w-5 h-5" />
          Filters
        </button>
      </div>

      {showFilters && (
        <div className="bg-slate-800 rounded-lg p-6 mb-6 border border-slate-700">
          <h3 className="text-lg font-semibold text-white mb-4">Filter Materials</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Min Price (₹)</label>
              <input
                type="number"
                value={filters.priceMin}
                onChange={(e) => onFilterChange({ ...filters, priceMin: e.target.value })}
                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Max Price (₹)</label>
              <input
                type="number"
                value={filters.priceMax}
                onChange={(e) => onFilterChange({ ...filters, priceMax: e.target.value })}
                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                placeholder="1000000"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Location</label>
              <select
                value={filters.location}
                onChange={(e) => onFilterChange({ ...filters, location: e.target.value })}
                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
              >
                <option value="">All Locations</option>
                {locations.map((loc) => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Quality</label>
              <select
                value={filters.quality}
                onChange={(e) => onFilterChange({ ...filters, quality: e.target.value })}
                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
              >
                <option value="">All Qualities</option>
                {qualities.map((qual) => (
                  <option key={qual} value={qual}>{qual}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {materials.map((material) => (
          <div
            key={material.id}
            className="bg-slate-800 rounded-lg border border-slate-700 p-6 hover:border-cyan-500 transition-all"
          >
            <h3 className="text-xl font-bold text-white mb-2">{material.name}</h3>
            <p className="text-slate-400 text-sm mb-4">{material.common_use}</p>

            <div className="space-y-2 mb-4">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm">Current Price:</span>
                <span className="text-cyan-400 font-bold text-lg">₹{material.current_price.toFixed(2)}/{material.unit}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-400 text-sm">
                <MapPin className="w-4 h-4" />
                {material.location}
              </div>
              <div className="flex items-center gap-2 text-slate-400 text-sm">
                <Award className="w-4 h-4" />
                {material.quality}
              </div>
              <div className="flex items-center gap-2 text-slate-400 text-sm">
                <Package className="w-4 h-4" />
                {material.availability}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => onSelectMaterial(material)}
                className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-semibold py-2 rounded-lg transition-colors"
              >
                View Details
              </button>
              <button
                onClick={() => addToCart(material)}
                disabled={addingToCart === material.id}
                className="flex items-center justify-center gap-2 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
              >
                <ShoppingCart className="w-4 h-4" />
                {addingToCart === material.id ? '...' : 'Add'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {materials.length === 0 && (
        <div className="text-center py-12">
          <p className="text-slate-400 text-lg">No materials found matching your filters</p>
        </div>
      )}
    </div>
  );
};
