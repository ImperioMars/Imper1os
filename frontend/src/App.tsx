import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Warehouse from './pages/Warehouse';
import Manufacturing from './pages/Manufacturing';
import Sales from './pages/Sales';
import Login from './pages/Login';
import Procurement from './pages/Procurement';
import Admin from './pages/Admin';
import './App.css';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = localStorage.getItem('token');
  if (!token) return <Navigate to="/login" />;
  return <>{children}</>;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/*" element={
          <ProtectedRoute>
            <Layout>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/warehouse" element={<Warehouse />} />
                <Route path="/manufacturing" element={<Manufacturing />} />
                <Route path="/sales" element={<Sales />} />
                <Route path="/procurement" element={<Procurement />} />
                <Route path="/admin" element={<Admin />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;
