import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Factory, LogOut, ShoppingCart, Bot } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface NavbarProps {
  onCartClick: () => void;
  onAIClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onCartClick, onAIClick }) => {
  const { user, signOut } = useAuth();
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    loadCartCount();

    const subscription = supabase
      .channel('cart_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'cart_items',
        filter: `user_id=eq.${user?.id}`,
      }, () => {
        loadCartCount();
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [user]);

  const loadCartCount = async () => {
    if (!user) return;

    const { count } = await supabase
      .from('cart_items')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id);

    setCartCount(count || 0);
  };

  return (
    <nav className="bg-slate-800 border-b border-slate-700">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Factory className="w-8 h-8 text-cyan-400 mr-3" />
            <div>
              <h1 className="text-xl font-bold text-white">Smart Procurement</h1>
              <p className="text-xs text-slate-400">Real-Time Material Price Insights</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={onAIClick}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
            >
              <Bot className="w-5 h-5" />
              <span>AI Assistant</span>
            </button>

            <button
              onClick={onCartClick}
              className="relative flex items-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg transition-colors"
            >
              <ShoppingCart className="w-5 h-5" />
              <span>Cart</span>
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-6 h-6 flex items-center justify-center rounded-full">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              onClick={signOut}
              className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};
