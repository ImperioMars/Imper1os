import React, { useEffect, useState } from 'react';
import api from '../api';
import { TrendingUp, AlertTriangle, Package } from 'lucide-react';

const Dashboard: React.FC = () => {
  const [insights, setInsights] = useState<string[]>([]);
  const [stats, setStats] = useState({ totalMaterials: 0, totalProducts: 0 });

  useEffect(() => {
    api.get('/ai/insights/').then(res => setInsights(res.data.insights)).catch(err => console.log(err));
    api.get('/materials/').then(res => setStats(prev => ({ ...prev, totalMaterials: res.data.length })));
    api.get('/products/').then(res => setStats(prev => ({ ...prev, totalProducts: res.data.length })));
  }, []);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
          <div className="flex items-center">
            <Package className="text-blue-500 mr-4" size={32} />
            <div>
              <p className="text-gray-500">Materials</p>
              <p className="text-2xl font-bold">{stats.totalMaterials}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
          <div className="flex items-center">
            <TrendingUp className="text-green-500 mr-4" size={32} />
            <div>
              <p className="text-gray-500">Products</p>
              <p className="text-2xl font-bold">{stats.totalProducts}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-red-500">
          <div className="flex items-center">
            <AlertTriangle className="text-red-500 mr-4" size={32} />
            <div>
              <p className="text-gray-500">Alerts</p>
              <p className="text-2xl font-bold">{insights.filter(i => i.includes('Критикалық')).length}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-8 rounded-lg shadow-md">
        <h2 className="text-xl font-bold mb-4 flex items-center">
          <TrendingUp className="mr-2 text-green-600" /> AI Insights
        </h2>
        <ul className="space-y-3">
          {insights.map((insight, index) => (
            <li key={index} className={`p-4 rounded-md ${insight.includes('Критикалық') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
              {insight}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Dashboard;
