import React, { useEffect, useState } from 'react';
import api from '../api';
import { ShoppingCart, Search } from 'lucide-react';

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock_quantity: number;
}

const Sales: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    api.get('/products/').then(res => setProducts(res.data)).catch(err => console.log(err));
  }, []);

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOrder = (product: Product) => {
    // Logic for ordering
    alert(`Тапсырыс қабылданды: ${product.name}`);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Sales Platform</h1>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search greenhouses..."
            className="pl-10 pr-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredProducts.map(product => (
          <div key={product.id} className="bg-white rounded-xl shadow-lg overflow-hidden flex flex-col">
            <div className="h-48 bg-gray-200 flex items-center justify-center">
              <span className="text-gray-400">Image Placeholder</span>
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <h3 className="text-xl font-bold mb-2">{product.name}</h3>
              <p className="text-gray-600 text-sm mb-4 flex-1">{product.description}</p>
              <div className="flex justify-between items-center mt-auto">
                <div>
                  <span className="text-2xl font-bold text-green-600">{product.price} ₸</span>
                  <p className="text-xs text-gray-500">{product.stock_quantity > 0 ? `${product.stock_quantity} in stock` : 'Out of stock'}</p>
                </div>
                <button
                  onClick={() => handleOrder(product)}
                  disabled={product.stock_quantity === 0}
                  className="bg-green-600 text-white p-3 rounded-lg hover:bg-green-700 transition disabled:opacity-50"
                >
                  <ShoppingCart size={20} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Sales;
