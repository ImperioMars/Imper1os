import React, { useEffect, useState } from 'react';
import api from '../api';

interface Material {
  id: number;
  name: string;
  unit: string;
  quantity: number;
  price_per_unit: number;
}

const Warehouse: React.FC = () => {
  const [materials, setMaterials] = useState<Material[]>([]);

  useEffect(() => {
    fetchMaterials();
  }, []);

  const fetchMaterials = () => {
    api.get('/materials/').then(res => setMaterials(res.data)).catch(err => console.log(err));
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Warehouse Management</h1>
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 text-sm font-semibold text-gray-600">Material Name</th>
              <th className="px-6 py-3 text-sm font-semibold text-gray-600">Stock Quantity</th>
              <th className="px-6 py-3 text-sm font-semibold text-gray-600">Unit</th>
              <th className="px-6 py-3 text-sm font-semibold text-gray-600">Price/Unit</th>
              <th className="px-6 py-3 text-sm font-semibold text-gray-600">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {materials.map(material => (
              <tr key={material.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">{material.name}</td>
                <td className="px-6 py-4 font-bold">{material.quantity}</td>
                <td className="px-6 py-4 text-gray-500">{material.unit}</td>
                <td className="px-6 py-4">{material.price_per_unit} ₸</td>
                <td className="px-6 py-4">
                  {material.quantity < 10 ? (
                    <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-semibold">Low Stock</span>
                  ) : (
                    <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">Healthy</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Warehouse;
