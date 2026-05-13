import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Warehouse, Factory, ShoppingCart, LogOut, Truck, ShieldCheck } from 'lucide-react';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <aside className="w-64 bg-white shadow-md">
        <div className="p-6 text-xl font-bold text-green-600">Greenhouse AI</div>
        <nav className="mt-6">
          <Link to="/" className="flex items-center px-6 py-3 text-gray-700 hover:bg-green-50 hover:text-green-600">
            <LayoutDashboard className="mr-3" size={20} /> Dashboard
          </Link>
          <Link to="/warehouse" className="flex items-center px-6 py-3 text-gray-700 hover:bg-green-50 hover:text-green-600">
            <Warehouse className="mr-3" size={20} /> Warehouse
          </Link>
          <Link to="/manufacturing" className="flex items-center px-6 py-3 text-gray-700 hover:bg-green-50 hover:text-green-600">
            <Factory className="mr-3" size={20} /> Manufacturing
          </Link>
          <Link to="/sales" className="flex items-center px-6 py-3 text-gray-700 hover:bg-green-50 hover:text-green-600">
            <ShoppingCart className="mr-3" size={20} /> Sales
          </Link>
          <Link to="/procurement" className="flex items-center px-6 py-3 text-gray-700 hover:bg-green-50 hover:text-green-600">
            <Truck className="mr-3" size={20} /> Procurement
          </Link>
          <Link to="/admin" className="flex items-center px-6 py-3 text-gray-700 hover:bg-green-50 hover:text-green-600">
            <ShieldCheck className="mr-3" size={20} /> Admin
          </Link>
          <button onClick={handleLogout} className="flex items-center w-full px-6 py-3 mt-10 text-gray-700 hover:bg-red-50 hover:text-red-600">
            <LogOut className="mr-3" size={20} /> Logout
          </button>
        </nav>
      </aside>
      <main className="flex-1 p-10 overflow-y-auto">
        {children}
      </main>
    </div>
  );
};

export default Layout;
