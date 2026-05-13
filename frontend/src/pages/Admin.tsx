import React, { useState, useEffect } from 'react';
import api from '../api';
import { UserPlus, Shield } from 'lucide-react';

interface User {
  id: number;
  email: string;
  full_name: string;
  role: string;
}

const Admin: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newUser, setNewUser] = useState({ email: '', password: '', full_name: '', role: 'worker' });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = () => {
    api.get('/admin/users/').then(res => setUsers(res.data)).catch(err => console.log(err));
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/users/', newUser);
      alert('Пайдаланушы сәтті қосылды!');
      setShowAdd(false);
      setNewUser({ email: '', password: '', full_name: '', role: 'worker' });
      fetchUsers();
    } catch (err) {
      alert('Қате орын алды');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Admin Panel (Қызметкерлер)</h1>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="bg-green-600 text-white px-4 py-2 rounded-md flex items-center"
        >
          <UserPlus size={20} className="mr-2" /> Жаңа қызметкер
        </button>
      </div>

      {showAdd && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-8">
          <h2 className="text-xl font-bold mb-4">Жаңа пайдаланушыны тіркеу</h2>
          <form onSubmit={handleAddUser} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text" placeholder="Толық аты-жөні" className="p-2 border rounded-md" required
              value={newUser.full_name} onChange={e => setNewUser({...newUser, full_name: e.target.value})}
            />
            <input
              type="email" placeholder="Email" className="p-2 border rounded-md" required
              value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})}
            />
            <input
              type="password" placeholder="Құпия сөз" className="p-2 border rounded-md" required
              value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})}
            />
            <select
              className="p-2 border rounded-md"
              value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})}
            >
              <option value="admin">Admin</option>
              <option value="manager">Manager</option>
              <option value="worker">Worker</option>
              <option value="customer">Customer</option>
            </select>
            <div className="md:col-span-2">
              <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded-md font-bold">Қосу</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 text-sm font-semibold text-gray-600">ID</th>
              <th className="px-6 py-3 text-sm font-semibold text-gray-600">Аты-жөні</th>
              <th className="px-6 py-3 text-sm font-semibold text-gray-600">Email</th>
              <th className="px-6 py-3 text-sm font-semibold text-gray-600">Рөлі</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {users.map(user => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">{user.id}</td>
                <td className="px-6 py-4 font-medium">{user.full_name}</td>
                <td className="px-6 py-4 text-gray-600">{user.email}</td>
                <td className="px-6 py-4">
                  <span className="flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-bold uppercase">
                    <Shield size={12} /> {user.role}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Admin;
