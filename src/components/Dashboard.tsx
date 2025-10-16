import React, { useEffect, useState } from 'react';
import { supabase, Material } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Navbar } from './Navbar';
import { CategoryCards } from './CategoryCards';
import { MaterialList } from './MaterialList';
import { PriceInsights } from './PriceInsights';
import { Charts } from './Charts';
import { Cart } from './Cart';
import { AIAssistant } from './AIAssistant';
import { PriceTicker } from './PriceTicker';
import { Loader2 } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCart, setShowCart] = useState(false);
  const [showAI, setShowAI] = useState(false);
  const [filters, setFilters] = useState({
    priceMin: '',
    priceMax: '',
    location: '',
    quality: '',
  });

  useEffect(() => {
    loadMaterials();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      updatePrices();
    }, 5000);

    return () => clearInterval(interval);
  }, [materials]);

  const loadMaterials = async () => {
    try {
      const { data, error } = await supabase
        .from('materials')
        .select('*')
        .order('category', { ascending: true });

      if (error) throw error;
      setMaterials(data || []);
    } catch (error) {
      console.error('Error loading materials:', error);
    } finally {
      setLoading(false);
    }
  };

  const updatePrices = () => {
    setMaterials((prev) =>
      prev.map((material) => ({
        ...material,
        current_price: material.base_price * (0.95 + Math.random() * 0.1),
      }))
    );
  };

  const filteredMaterials = materials.filter((material) => {
    if (selectedCategory && material.category !== selectedCategory) return false;
    if (filters.priceMin && material.current_price < parseFloat(filters.priceMin)) return false;
    if (filters.priceMax && material.current_price > parseFloat(filters.priceMax)) return false;
    if (filters.location && !material.location.toLowerCase().includes(filters.location.toLowerCase())) return false;
    if (filters.quality && material.quality !== filters.quality) return false;
    return true;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-cyan-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900">
      <Navbar onCartClick={() => setShowCart(true)} onAIClick={() => setShowAI(true)} />

      <PriceTicker materials={materials.slice(0, 10)} />

      <div className="container mx-auto px-4 py-8">
        {!selectedCategory && !selectedMaterial && (
          <>
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-white mb-2">Material Categories</h2>
              <p className="text-slate-400">Select a category to explore materials</p>
            </div>
            <CategoryCards
              materials={materials}
              onSelectCategory={setSelectedCategory}
            />
          </>
        )}

        {selectedCategory && !selectedMaterial && (
          <MaterialList
            materials={filteredMaterials}
            category={selectedCategory}
            filters={filters}
            onFilterChange={setFilters}
            onBack={() => setSelectedCategory(null)}
            onSelectMaterial={setSelectedMaterial}
          />
        )}

        {selectedMaterial && (
          <PriceInsights
            material={selectedMaterial}
            onBack={() => setSelectedMaterial(null)}
          />
        )}

        {!selectedMaterial && (
          <Charts materials={materials} />
        )}
      </div>

      {showCart && <Cart onClose={() => setShowCart(false)} />}
      {showAI && (
        <AIAssistant
          materials={materials}
          filters={filters}
          onClose={() => setShowAI(false)}
        />
      )}
    </div>
  );
};
