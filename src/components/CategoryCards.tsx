import React from 'react';
import { Material } from '../lib/supabase';
import { Wrench, Droplet, Package, FlaskConical } from 'lucide-react';

interface CategoryCardsProps {
  materials: Material[];
  onSelectCategory: (category: string) => void;
}

export const CategoryCards: React.FC<CategoryCardsProps> = ({ materials, onSelectCategory }) => {
  const categories = [
    { name: 'Metals', icon: Wrench, color: 'from-orange-500 to-red-600' },
    { name: 'Oils', icon: Droplet, color: 'from-blue-500 to-cyan-600' },
    { name: 'Polymers', icon: Package, color: 'from-green-500 to-emerald-600' },
    { name: 'Chemicals', icon: FlaskConical, color: 'from-purple-500 to-pink-600' },
  ];

  const getCategoryCount = (category: string) => {
    return materials.filter((m) => m.category === category).length;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {categories.map((category) => {
        const Icon = category.icon;
        const count = getCategoryCount(category.name);

        return (
          <div
            key={category.name}
            className="bg-slate-800 rounded-lg border border-slate-700 p-6 hover:border-cyan-500 transition-all cursor-pointer group"
            onClick={() => onSelectCategory(category.name)}
          >
            <div className={`w-16 h-16 bg-gradient-to-br ${category.color} rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
              <Icon className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">{category.name}</h3>
            <p className="text-slate-400 text-sm mb-4">{count} materials available</p>
            <button className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-semibold py-2 rounded-lg transition-colors">
              See All
            </button>
          </div>
        );
      })}
    </div>
  );
};
