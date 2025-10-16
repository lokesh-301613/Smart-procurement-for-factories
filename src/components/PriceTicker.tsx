import React from 'react';
import { Material } from '../lib/supabase';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface PriceTickerProps {
  materials: Material[];
}

export const PriceTicker: React.FC<PriceTickerProps> = ({ materials }) => {
  return (
    <div className="bg-slate-800 border-b border-slate-700 py-3 overflow-hidden">
      <div className="animate-scroll whitespace-nowrap">
        {materials.concat(materials).map((material, index) => {
          const change = ((material.current_price - material.base_price) / material.base_price) * 100;
          const isPositive = change >= 0;

          return (
            <span key={`${material.id}-${index}`} className="inline-flex items-center mx-6">
              <span className="text-slate-300 font-semibold">{material.name}</span>
              <span className="mx-2 text-cyan-400">₹{material.current_price.toFixed(2)}</span>
              <span className={`flex items-center ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
                {isPositive ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
                {Math.abs(change).toFixed(2)}%
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
};
