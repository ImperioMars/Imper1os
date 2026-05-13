import React, { useEffect, useState } from 'react';
import api from '../api';
import { Package, Hammer } from 'lucide-react';

interface Product {
  id: number;
  name: string;
  stock_quantity: number;
}

const Manufacturing: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = () => {
    api.get('/products/').then(res => setProducts(res.data)).catch(err => console.log(err));
  };

  const handleProduce = (productId: number) => {
    setLoading(true);
    api.post('/produce/', { product_id: productId, quantity: 1 })
      .then(() => {
        alert('Өндіріс сәтті аяқталды!');
        fetchProducts();
      })
      .catch(err => alert(err.response?.data?.detail || 'Қате орын алды'))
      .finally(() => setLoading(false));
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Manufacturing Module</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map(product => (
          <div key={product.id} className="bg-white p-6 rounded-lg shadow-md border-t-4 border-green-500">
            <div className="flex justify-between items-center mb-4">
              <div className="bg-green-100 p-2 rounded-lg">
                <Package className="text-green-600" size={24} />
              </div>
              <span className="text-sm font-semibold text-gray-500">Stock: {product.stock_quantity}</span>
            </div>
            <h3 className="text-lg font-bold mb-4">{product.name}</h3>
            <button
              onClick={() => handleProduce(product.id)}
              disabled={loading}
              className="w-full flex items-center justify-center bg-green-600 text-white py-2 rounded-md hover:bg-green-700 transition disabled:opacity-50"
            >
              <Hammer className="mr-2" size={18} /> Produce 1 Unit
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Manufacturing;
