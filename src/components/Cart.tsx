import React, { useEffect, useState } from 'react';
import { supabase, CartItem, Material } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { X, Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';

interface CartProps {
  onClose: () => void;
}

export const Cart: React.FC<CartProps> = ({ onClose }) => {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState<(CartItem & { materials: Material })[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    loadCart();
  }, [user]);

  const loadCart = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('cart_items')
        .select('*, materials(*)')
        .eq('user_id', user.id);

      if (error) throw error;
      setCartItems(data || []);
    } catch (error) {
      console.error('Error loading cart:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      await removeItem(itemId);
      return;
    }

    try {
      await supabase
        .from('cart_items')
        .update({ quantity: newQuantity })
        .eq('id', itemId);

      loadCart();
    } catch (error) {
      console.error('Error updating quantity:', error);
    }
  };

  const removeItem = async (itemId: string) => {
    try {
      await supabase
        .from('cart_items')
        .delete()
        .eq('id', itemId);

      loadCart();
    } catch (error) {
      console.error('Error removing item:', error);
    }
  };

  const checkout = async () => {
    if (!user || cartItems.length === 0) return;

    setProcessing(true);
    try {
      const totalAmount = cartItems.reduce(
        (sum, item) => sum + item.materials.current_price * item.quantity,
        0
      );

      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert([{
          user_id: user.id,
          total_amount: totalAmount,
          status: 'confirmed',
        }])
        .select()
        .single();

      if (orderError) throw orderError;

      const orderItems = cartItems.map((item) => ({
        order_id: order.id,
        material_id: item.material_id,
        quantity: item.quantity,
        price: item.materials.current_price,
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) throw itemsError;

      await supabase
        .from('cart_items')
        .delete()
        .eq('user_id', user.id);

      loadCart();
      alert('Order placed successfully!');
    } catch (error) {
      console.error('Error processing order:', error);
      alert('Error placing order. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const totalAmount = cartItems.reduce(
    (sum, item) => sum + item.materials.current_price * item.quantity,
    0
  );

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 rounded-lg border border-slate-700 max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <ShoppingBag className="w-6 h-6" />
            Shopping Cart
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="text-center text-slate-400 py-8">Loading...</div>
          ) : cartItems.length === 0 ? (
            <div className="text-center text-slate-400 py-8">
              Your cart is empty
            </div>
          ) : (
            <div className="space-y-4">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-slate-700 rounded-lg p-4 flex items-center justify-between"
                >
                  <div className="flex-1">
                    <h3 className="text-white font-semibold">{item.materials.name}</h3>
                    <p className="text-slate-400 text-sm">{item.materials.category}</p>
                    <p className="text-cyan-400 font-semibold mt-1">
                      ₹{item.materials.current_price.toFixed(2)}/{item.materials.unit}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="p-1 bg-slate-600 hover:bg-slate-500 rounded transition-colors"
                      >
                        <Minus className="w-4 h-4 text-white" />
                      </button>
                      <span className="text-white font-semibold w-12 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-1 bg-slate-600 hover:bg-slate-500 rounded transition-colors"
                      >
                        <Plus className="w-4 h-4 text-white" />
                      </button>
                    </div>

                    <div className="text-right">
                      <p className="text-white font-bold">
                        ₹{(item.materials.current_price * item.quantity).toFixed(2)}
                      </p>
                    </div>

                    <button
                      onClick={() => removeItem(item.id)}
                      className="p-2 text-red-400 hover:text-red-300 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="border-t border-slate-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-slate-400 text-lg">Total Amount:</span>
              <span className="text-cyan-400 text-2xl font-bold">
                ₹{totalAmount.toFixed(2)}
              </span>
            </div>
            <button
              onClick={checkout}
              disabled={processing}
              className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {processing ? 'Processing...' : 'Checkout & Place Order'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
