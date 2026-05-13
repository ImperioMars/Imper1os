import React, { useState, useEffect } from 'react';
import api from '../api';
import { Plus, Trash2, CheckCircle } from 'lucide-react';

interface Material {
  id: number;
  name: string;
}

const Procurement: React.FC = () => {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [items, setItems] = useState([{ material_id: 0, quantity: 0, price: 0 }]);

  useEffect(() => {
    api.get('/materials/').then(res => setMaterials(res.data)).catch(err => console.log(err));
  }, []);

  const addItem = () => setItems([...items, { material_id: 0, quantity: 0, price: 0 }]);
  const removeItem = (index: number) => setItems(items.filter((_, i) => i !== index));

  const updateItem = (index: number, field: string, value: any) => {
    const newItems: any = [...items];
    newItems[index][field] = value;
    setItems(newItems);
  };

  const handleSubmit = async () => {
    try {
      await api.post('/receive-supply/', { items });
      alert('Тауарлар сәтті қабылданды!');
      setItems([{ material_id: 0, quantity: 0, price: 0 }]);
    } catch (err) {
      alert('Қате орын алды');
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Procurement (Тауар қабылдау)</h1>
      <div className="bg-white p-8 rounded-lg shadow-md">
        <h2 className="text-xl font-bold mb-6">Жаңа жеткізілім</h2>
        <div className="space-y-4">
          {items.map((item, index) => (
            <div key={index} className="flex gap-4 items-end border-b pb-4">
              <div className="flex-1">
                <label className="block text-sm font-medium mb-1">Материал</label>
                <select
                  className="w-full p-2 border rounded-md"
                  value={item.material_id}
                  onChange={(e) => updateItem(index, 'material_id', parseInt(e.target.value))}
                >
                  <option value={0}>Таңдаңыз...</option>
                  {materials.map(m => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>
              <div className="w-32">
                <label className="block text-sm font-medium mb-1">Саны</label>
                <input
                  type="number"
                  className="w-full p-2 border rounded-md"
                  value={item.quantity}
                  onChange={(e) => updateItem(index, 'quantity', parseFloat(e.target.value))}
                />
              </div>
              <div className="w-40">
                <label className="block text-sm font-medium mb-1">Бағасы (бірлігі)</label>
                <input
                  type="number"
                  className="w-full p-2 border rounded-md"
                  value={item.price}
                  onChange={(e) => updateItem(index, 'price', parseFloat(e.target.value))}
                />
              </div>
              <button onClick={() => removeItem(index)} className="p-2 text-red-500 hover:bg-red-50 rounded-md">
                <Trash2 size={20} />
              </button>
            </div>
          ))}
        </div>
        <div className="mt-6 flex justify-between">
          <button onClick={addItem} className="flex items-center text-green-600 font-bold hover:underline">
            <Plus size={20} className="mr-1" /> Тағы қосу
          </button>
          <button onClick={handleSubmit} className="bg-green-600 text-white px-6 py-2 rounded-md flex items-center hover:bg-green-700">
            <CheckCircle size={20} className="mr-2" /> Жеткізілімді растау
          </button>
        </div>
      </div>
    </div>
  );
};

export default Procurement;
