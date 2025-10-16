import React, { useRef } from 'react';
import { Material } from '../lib/supabase';
import { Pie, Line } from 'react-chartjs-2';
import { Download } from 'lucide-react';
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(ArcElement, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

interface ChartsProps {
  materials: Material[];
}

export const Charts: React.FC<ChartsProps> = ({ materials }) => {
  const pieChartRef = useRef<any>(null);
  const lineChartRef = useRef<any>(null);

  const categoryData = materials.reduce((acc, material) => {
    acc[material.category] = (acc[material.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const pieData = {
    labels: Object.keys(categoryData),
    datasets: [
      {
        data: Object.values(categoryData),
        backgroundColor: [
          'rgba(251, 146, 60, 0.8)',
          'rgba(34, 211, 238, 0.8)',
          'rgba(52, 211, 153, 0.8)',
          'rgba(168, 85, 247, 0.8)',
        ],
        borderColor: [
          'rgb(251, 146, 60)',
          'rgb(34, 211, 238)',
          'rgb(52, 211, 153)',
          'rgb(168, 85, 247)',
        ],
        borderWidth: 2,
      },
    ],
  };

  const priceInflationData = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    datasets: materials.slice(0, 5).map((material, index) => {
      const colors = [
        'rgb(251, 146, 60)',
        'rgb(34, 211, 238)',
        'rgb(52, 211, 153)',
        'rgb(168, 85, 247)',
        'rgb(248, 113, 113)',
      ];
      return {
        label: material.name,
        data: [
          material.base_price * 0.95,
          material.base_price * 0.98,
          material.base_price * 1.02,
          material.current_price,
        ],
        borderColor: colors[index],
        backgroundColor: colors[index].replace('rgb', 'rgba').replace(')', ', 0.1)'),
        tension: 0.4,
      };
    }),
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#fff',
        },
      },
    },
  };

  const lineChartOptions = {
    ...chartOptions,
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

  const downloadChart = (chartRef: any, filename: string) => {
    if (chartRef.current) {
      const url = chartRef.current.toBase64Image();
      const link = document.createElement('a');
      link.download = filename;
      link.href = url;
      link.click();
    }
  };

  return (
    <div className="mt-12">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-3xl font-bold text-white">Market Analysis</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-800 rounded-lg border border-slate-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-white">Material Distribution</h3>
            <button
              onClick={() => downloadChart(pieChartRef, 'material-distribution.png')}
              className="flex items-center gap-2 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors text-sm"
            >
              <Download className="w-4 h-4" />
              Download
            </button>
          </div>
          <div className="h-80">
            <Pie ref={pieChartRef} data={pieData} options={chartOptions} />
          </div>
        </div>

        <div className="bg-slate-800 rounded-lg border border-slate-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-white">Price Inflation Trends</h3>
            <button
              onClick={() => downloadChart(lineChartRef, 'price-trends.png')}
              className="flex items-center gap-2 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors text-sm"
            >
              <Download className="w-4 h-4" />
              Download
            </button>
          </div>
          <div className="h-80">
            <Line ref={lineChartRef} data={priceInflationData} options={lineChartOptions} />
          </div>
        </div>
      </div>

      <div className="mt-6 bg-slate-800 rounded-lg border border-slate-700 p-6">
        <h3 className="text-xl font-semibold text-white mb-4">Market Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-700 rounded-lg p-4">
            <p className="text-slate-400 text-sm mb-1">Total Materials</p>
            <p className="text-white text-2xl font-bold">{materials.length}</p>
          </div>
          <div className="bg-slate-700 rounded-lg p-4">
            <p className="text-slate-400 text-sm mb-1">Categories</p>
            <p className="text-white text-2xl font-bold">{Object.keys(categoryData).length}</p>
          </div>
          <div className="bg-slate-700 rounded-lg p-4">
            <p className="text-slate-400 text-sm mb-1">Avg Price</p>
            <p className="text-white text-2xl font-bold">
              ₹{(materials.reduce((sum, m) => sum + m.current_price, 0) / materials.length).toFixed(2)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
