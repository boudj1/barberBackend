import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, useAuthStore } from '../store/auth';
import toast from 'react-hot-toast';
import { LogOut, Check, Clock } from 'lucide-react';

export default function BarberDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [queue, setQueue] = useState([]);
  const [currentClient, setCurrentClient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [barberStatus, setBarberStatus] = useState('available');

  useEffect(() => {
    fetchQueue();
    const interval = setInterval(fetchQueue, 3000); // Refresh every 3 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchQueue = async () => {
    try {
      const response = await api.get('/queue');
      setQueue(response.data.queue || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching queue:', error);
    }
  };

  const handleCompleteClient = async (clientId) => {
    if (!window.confirm('Mark this client as completed?')) return;

    try {
      await api.post(`/barber/complete/${clientId}`);
      toast.success('Client completed!');
      setCurrentClient(null);
      fetchQueue();
    } catch (error) {
      toast.error('Error completing client');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const confirmedClients = queue.filter((c) => c.status === 'confirmed');
  const waitingClients = queue.filter((c) => c.status === 'waiting');

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Header */}
      <nav className="bg-slate-900 text-white p-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold">Barber Dashboard</h1>
            <p className="text-sm text-slate-300">Welcome, {user?.name || 'Barber'}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div
                className={`w-3 h-3 rounded-full ${
                  barberStatus === 'available' ? 'bg-green-500' : 'bg-orange-500'
                }`}
              ></div>
              <span className="capitalize">{barberStatus}</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 px-3 py-2 rounded transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto p-6">
        {/* Current Client Card */}
        {confirmedClients.length > 0 ? (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6 border-l-4 border-blue-600">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Clock className="w-6 h-6 text-blue-600" />
              Now Serving
            </h2>

            <div className="bg-blue-50 p-6 rounded-lg">
              <p className="text-slate-600 mb-2">Client Name</p>
              <p className="text-3xl font-bold text-blue-600 mb-4">
                {confirmedClients[0]?.name}
              </p>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-slate-600 text-sm">Phone</p>
                  <p className="font-semibold">{confirmedClients[0]?.phone}</p>
                </div>
                <div>
                  <p className="text-slate-600 text-sm">Wait Time</p>
                  <p className="font-semibold">
                    {Math.ceil(
                      (new Date() - new Date(confirmedClients[0]?.created_at)) / 60000
                    )}{' '}
                    min
                  </p>
                </div>
              </div>

              <button
                onClick={() => handleCompleteClient(confirmedClients[0]?.id)}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <Check className="w-5 h-5" />
                Mark as Completed
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-6 mb-6">
            <p className="text-yellow-800 font-semibold">⏳ No client being served</p>
            <p className="text-yellow-700 text-sm mt-2">
              Confirm a client from the queue to start serving them
            </p>
          </div>
        )}

        {/* Queue Lists */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Waiting Queue */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-xl font-bold mb-4">
              Waiting Queue ({waitingClients.length})
            </h3>

            {loading ? (
              <p className="text-slate-600">Loading...</p>
            ) : waitingClients.length === 0 ? (
              <p className="text-slate-600 text-center py-8">No clients waiting</p>
            ) : (
              <div className="space-y-3">
                {waitingClients.map((client, index) => (
                  <div
                    key={client.id}
                    className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-semibold">#{client.position}</p>
                        <p className="text-slate-700 font-medium mt-1">{client.name}</p>
                        <p className="text-sm text-slate-600">{client.phone}</p>
                      </div>
                      <button
                        onClick={async () => {
                          try {
                            await api.patch(`/queue/${client.id}/status`, {
                              status: 'confirmed',
                            });
                            toast.success('Client called!');
                            fetchQueue();
                          } catch (error) {
                            toast.error('Error confirming client');
                          }
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm transition-colors ml-2"
                      >
                        Call
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Confirmed Queue */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-xl font-bold mb-4">
              Confirmed ({confirmedClients.length})
            </h3>

            {confirmedClients.length === 0 ? (
              <p className="text-slate-600 text-center py-8">No confirmed clients</p>
            ) : (
              <div className="space-y-3">
                {confirmedClients.map((client) => (
                  <div
                    key={client.id}
                    className="p-4 border-l-4 border-green-500 bg-green-50 rounded-lg"
                  >
                    <p className="font-semibold text-green-900">{client.name}</p>
                    <p className="text-sm text-green-700">{client.phone}</p>
                    <div className="mt-2 flex gap-2">
                      <button
                        onClick={() => handleCompleteClient(client.id)}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white text-sm px-3 py-1 rounded transition-colors"
                      >
                        Completed
                      </button>
                      <button
                        onClick={async () => {
                          try {
                            await api.patch(`/queue/${client.id}/status`, {
                              status: 'declined',
                            });
                            toast.success('Client declined');
                            fetchQueue();
                          } catch (error) {
                            toast.error('Error declining client');
                          }
                        }}
                        className="flex-1 bg-red-600 hover:bg-red-700 text-white text-sm px-3 py-1 rounded transition-colors"
                      >
                        No-show
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="bg-white p-4 rounded-lg shadow">
            <p className="text-slate-600 text-sm">Total in Queue</p>
            <p className="text-3xl font-bold text-blue-600">{queue.length}</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <p className="text-slate-600 text-sm">Avg Wait Time</p>
            <p className="text-3xl font-bold text-orange-600">~20 min</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <p className="text-slate-600 text-sm">Status</p>
            <p className="text-3xl font-bold text-green-600">Available</p>
          </div>
        </div>
      </div>
    </div>
  );
}
