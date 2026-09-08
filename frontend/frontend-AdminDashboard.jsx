import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { api, useAuthStore } from '../store/auth';
import toast from 'react-hot-toast';
import { LogOut, Plus, Users, QrCode, BarChart3 } from 'lucide-react';

// Components
const AdminNav = ({ onLogout }) => (
  <nav className="bg-slate-900 text-white p-4">
    <div className="max-w-6xl mx-auto flex justify-between items-center">
      <h1 className="text-xl font-bold">Admin Dashboard</h1>
      <button
        onClick={onLogout}
        className="flex items-center gap-2 bg-red-600 hover:bg-red-700 px-3 py-2 rounded transition-colors"
      >
        <LogOut className="w-4 h-4" />
        Logout
      </button>
    </div>
  </nav>
);

const BarbersList = () => {
  const [barbers, setBarbers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newBarber, setNewBarber] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
  });

  useEffect(() => {
    fetchBarbers();
  }, []);

  const fetchBarbers = async () => {
    try {
      const response = await api.get('/admin/barbers');
      setBarbers(response.data);
    } catch (error) {
      toast.error('Failed to fetch barbers');
    } finally {
      setLoading(false);
    }
  };

  const handleAddBarber = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/barbers', newBarber);
      toast.success('Barber added successfully');
      setNewBarber({ name: '', email: '', password: '', phone: '' });
      setShowAddForm(false);
      fetchBarbers();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error adding barber');
    }
  };

  const handleDeleteBarber = async (id) => {
    if (window.confirm('Are you sure?')) {
      try {
        await api.delete(`/admin/barbers/${id}`);
        toast.success('Barber deleted');
        fetchBarbers();
      } catch (error) {
        toast.error('Error deleting barber');
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Barbers</h2>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add Barber
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddBarber} className="bg-white p-6 rounded-lg mb-6 shadow">
          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Name"
              value={newBarber.name}
              onChange={(e) =>
                setNewBarber((prev) => ({ ...prev, name: e.target.value }))
              }
              className="px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-600"
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={newBarber.email}
              onChange={(e) =>
                setNewBarber((prev) => ({ ...prev, email: e.target.value }))
              }
              className="px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-600"
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={newBarber.password}
              onChange={(e) =>
                setNewBarber((prev) => ({ ...prev, password: e.target.value }))
              }
              className="px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-600"
              required
            />
            <input
              type="tel"
              placeholder="Phone"
              value={newBarber.phone}
              onChange={(e) =>
                setNewBarber((prev) => ({ ...prev, phone: e.target.value }))
              }
              className="px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div className="mt-4 flex gap-2">
            <button
              type="submit"
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded transition-colors"
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="bg-gray-400 hover:bg-gray-500 text-white px-6 py-2 rounded transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p>Loading...</p>
      ) : barbers.length === 0 ? (
        <p className="text-slate-600">No barbers yet. Add one to get started!</p>
      ) : (
        <div className="grid gap-4">
          {barbers.map((barber) => (
            <div
              key={barber.id}
              className="bg-white p-4 rounded-lg shadow flex justify-between items-center"
            >
              <div>
                <h3 className="font-semibold">{barber.name}</h3>
                <p className="text-sm text-slate-600">{barber.users?.email}</p>
                <p className="text-sm text-slate-600">{barber.users?.phone}</p>
              </div>
              <div className="flex gap-2 items-center">
                <span
                  className={`px-3 py-1 rounded text-sm font-medium ${
                    barber.status === 'available'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {barber.status}
                </span>
                <button
                  onClick={() => handleDeleteBarber(barber.id)}
                  className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded transition-colors text-sm"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const QRCodeGenerator = () => {
  const [qrCode, setQrCode] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleGenerateQR = async () => {
    setLoading(true);
    try {
      const response = await api.post('/admin/qr-code');
      setQrCode(response.data);
      toast.success('QR code generated!');
    } catch (error) {
      toast.error('Error generating QR code');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!qrCode) return;

    const link = document.createElement('a');
    link.href = qrCode.qrCode;
    link.download = 'barbershop-qr.png';
    link.click();
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">QR Code Generator</h2>

      <button
        onClick={handleGenerateQR}
        disabled={loading}
        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-6 py-3 rounded transition-colors font-semibold"
      >
        <QrCode className="w-5 h-5" />
        {loading ? 'Generating...' : 'Generate QR Code'}
      </button>

      {qrCode && (
        <div className="mt-8 bg-white p-6 rounded-lg shadow text-center">
          <img src={qrCode.qrCode} alt="QR Code" className="w-64 h-64 mx-auto" />
          <p className="mt-4 text-slate-600">ID: {qrCode.qrId}</p>
          <p className="text-sm text-slate-500 mt-2">{qrCode.qrUrl}</p>

          <div className="mt-6 flex gap-3 justify-center">
            <button
              onClick={handleDownload}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded transition-colors"
            >
              Download QR Code
            </button>
            <button
              onClick={() => setQrCode(null)}
              className="bg-gray-400 hover:bg-gray-500 text-white px-6 py-2 rounded transition-colors"
            >
              Clear
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const Dashboard = () => (
  <div>
    <h2 className="text-2xl font-bold mb-6">Welcome to Admin Dashboard</h2>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex items-center">
          <Users className="w-10 h-10 text-blue-600 mr-4" />
          <div>
            <p className="text-slate-600">Barbers</p>
            <p className="text-2xl font-bold">Manage Team</p>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex items-center">
          <QrCode className="w-10 h-10 text-green-600 mr-4" />
          <div>
            <p className="text-slate-600">QR Codes</p>
            <p className="text-2xl font-bold">Generate & Share</p>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex items-center">
          <BarChart3 className="w-10 h-10 text-purple-600 mr-4" />
          <div>
            <p className="text-slate-600">Analytics</p>
            <p className="text-2xl font-bold">Coming Soon</p>
          </div>
        </div>
      </div>
    </div>
  </div>
);

// Main Admin Dashboard
export default function AdminDashboard() {
  const navigate = useNavigate();
  const { logout } = useAuthStore();
  const [activeTab, setActiveTab] = useState('dashboard');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <AdminNav onLogout={handleLogout} />

      <div className="max-w-6xl mx-auto p-6">
        {/* Tab Navigation */}
        <div className="bg-white rounded-lg shadow mb-6 overflow-hidden">
          <div className="flex border-b border-slate-200">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex-1 px-6 py-3 text-center font-semibold transition-colors ${
                activeTab === 'dashboard'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('barbers')}
              className={`flex-1 px-6 py-3 text-center font-semibold transition-colors ${
                activeTab === 'barbers'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              Barbers
            </button>
            <button
              onClick={() => setActiveTab('qrcode')}
              className={`flex-1 px-6 py-3 text-center font-semibold transition-colors ${
                activeTab === 'qrcode'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              QR Codes
            </button>
          </div>

          <div className="p-6">
            {activeTab === 'dashboard' && <Dashboard />}
            {activeTab === 'barbers' && <BarbersList />}
            {activeTab === 'qrcode' && <QRCodeGenerator />}
          </div>
        </div>
      </div>
    </div>
  );
}
