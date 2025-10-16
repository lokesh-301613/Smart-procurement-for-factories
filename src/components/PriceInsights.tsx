import React, { useEffect, useState } from 'react';
import { Material, PriceHistory } from '../lib/supabase';
import { supabase } from '../lib/supabase';
import { ArrowLeft, TrendingUp, Download, Bell, ShoppingCart } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

interface PriceInsightsProps {
  material: Material;
  onBack: () => void;
}

export const PriceInsights: React.FC<PriceInsightsProps> = ({ material, onBack }) => {
  const { user } = useAuth();
  const [priceHistory, setPriceHistory] = useState<PriceHistory[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [alertThreshold, setAlertThreshold] = useState('');
  const [alertEmail, setAlertEmail] = useState('');
  const [showAlertForm, setShowAlertForm] = useState(false);

  useEffect(() => {
    loadPriceHistory();
    generateHistoricalData();
  }, [material.id]);

  const loadPriceHistory = async () => {
    const { data } = await supabase
      .from('price_history')
      .select('*')
      .eq('material_id', material.id)
      .order('recorded_at', { ascending: true })
      .limit(30);

    if (data && data.length > 0) {
      setPriceHistory(data);
    }
  };

  const generateHistoricalData = async () => {
    const { data: existing } = await supabase
      .from('price_history')
      .select('*')
      .eq('material_id', material.id)
      .limit(1);

    if (existing && existing.length > 0) return;

    const historicalData = [];
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const variance = 0.85 + Math.random() * 0.3;
      historicalData.push({
        material_id: material.id,
        price: material.base_price * variance,
        recorded_at: date.toISOString(),
      });
    }

    await supabase.from('price_history').insert(historicalData);
    loadPriceHistory();
  };

  const addToCart = async () => {
    if (!user) return;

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
          .update({ quantity: existing.quantity + quantity })
          .eq('id', existing.id);
      } else {
        await supabase
          .from('cart_items')
          .insert([{
            user_id: user.id,
            material_id: material.id,
            quantity,
          }]);
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
    }
  };

  const createPriceAlert = async () => {
    if (!user || !alertThreshold || !alertEmail) return;

    try {
      await supabase.from('price_alerts').insert([{
        user_id: user.id,
        material_id: material.id,
        threshold_price: parseFloat(alertThreshold),
        email: alertEmail,
        is_active: true,
      }]);

      setShowAlertForm(false);
      setAlertThreshold('');
      setAlertEmail('');
    } catch (error) {
      console.error('Error creating alert:', error);
    }
  };

  const chartData = {
    labels: priceHistory.map((h) => new Date(h.recorded_at).toLocaleDateString()),
    datasets: [
      {
        label: 'Price (₹)',
        data: priceHistory.map((h) => h.price),
        borderColor: 'rgb(34, 211, 238)',
        backgroundColor: 'rgba(34, 211, 238, 0.1)',
        tension: 0.4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: 'Price History (Last 30 Days)',
        color: '#fff',
      },
    },
    scales: {
      x: {
        ticks: { color: '#94a3b8' },
        grid: { color: '#334155' },
      },
      y: {
        ticks: { color: '#94a3b8' },
        grid: { color: '#334155' },
      },
    },
  };

  const totalPrice = material.current_price * quantity;
  const avgPrice = priceHistory.length > 0
    ? priceHistory.reduce((sum, h) => sum + h.price, 0) / priceHistory.length
    : material.base_price;
  const priceChange = ((material.current_price - avgPrice) / avgPrice) * 100;

  return (
    <div>
      <button
        onClick={onBack}
        className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors mb-6"
      >
        <ArrowLeft className="w-5 h-5" />
        Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 bg-slate-800 rounded-lg border border-slate-700 p-6">
          <h2 className="text-2xl font-bold text-white mb-4">{material.name}</h2>
          <p className="text-slate-400 mb-6">{material.common_use}</p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-slate-700 rounded-lg p-4">
              <p className="text-slate-400 text-sm mb-1">Current Price</p>
              <p className="text-cyan-400 text-xl font-bold">₹{material.current_price.toFixed(2)}</p>
            </div>
            <div className="bg-slate-700 rounded-lg p-4">
              <p className="text-slate-400 text-sm mb-1">Avg Price (30d)</p>
              <p className="text-white text-xl font-bold">₹{avgPrice.toFixed(2)}</p>
            </div>
            <div className="bg-slate-700 rounded-lg p-4">
              <p className="text-slate-400 text-sm mb-1">Change</p>
              <p className={`text-xl font-bold ${priceChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)}%
              </p>
            </div>
            <div className="bg-slate-700 rounded-lg p-4">
              <p className="text-slate-400 text-sm mb-1">Location</p>
              <p className="text-white text-xl font-bold">{material.location}</p>
            </div>
          </div>

          <div className="h-80 mb-6">
            <Line data={chartData} options={chartOptions} />
          </div>

          <div className="flex gap-4">
            <button
              onClick={() => setShowAlertForm(!showAlertForm)}
              className="flex items-center gap-2 px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg transition-colors"
            >
              <Bell className="w-5 h-5" />
              Set Price Alert
            </button>
          </div>

          {showAlertForm && (
            <div className="mt-4 bg-slate-700 rounded-lg p-4">
              <h3 className="text-white font-semibold mb-3">Create Price Alert</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="number"
                  value={alertThreshold}
                  onChange={(e) => setAlertThreshold(e.target.value)}
                  placeholder="Alert when price below (₹)"
                  className="px-4 py-2 bg-slate-600 border border-slate-500 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
                <input
                  type="email"
                  value={alertEmail}
                  onChange={(e) => setAlertEmail(e.target.value)}
                  placeholder="Your email"
                  className="px-4 py-2 bg-slate-600 border border-slate-500 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>
              <button
                onClick={createPriceAlert}
                className="mt-3 bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Create Alert
              </button>
            </div>
          )}
        </div>

        <div className="bg-slate-800 rounded-lg border border-slate-700 p-6">
          <h3 className="text-xl font-bold text-white mb-4">Add to Cart</h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Quantity ({material.unit})
              </label>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(parseFloat(e.target.value) || 1)}
                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            <div className="bg-slate-700 rounded-lg p-4">
              <p className="text-slate-400 text-sm mb-1">Unit Price</p>
              <p className="text-white text-lg font-semibold">₹{material.current_price.toFixed(2)}</p>
            </div>

            <div className="bg-slate-700 rounded-lg p-4">
              <p className="text-slate-400 text-sm mb-1">Total Price</p>
              <p className="text-cyan-400 text-2xl font-bold">₹{totalPrice.toFixed(2)}</p>
            </div>

            <button
              onClick={addToCart}
              className="w-full flex items-center justify-center gap-2 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold py-3 rounded-lg transition-colors"
            >
              <ShoppingCart className="w-5 h-5" />
              Add to Cart
            </button>

            <div className="pt-4 border-t border-slate-700">
              <h4 className="text-white font-semibold mb-2">Material Details</h4>
              <div className="space-y-2 text-sm">
                <p className="text-slate-400">Quality: <span className="text-white">{material.quality}</span></p>
                <p className="text-slate-400">Availability: <span className="text-white">{material.availability}</span></p>
                <p className="text-slate-400">Category: <span className="text-white">{material.category}</span></p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
