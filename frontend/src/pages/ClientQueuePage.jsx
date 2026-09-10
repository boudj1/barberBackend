import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Clock, Users, Check, X } from 'lucide-react';
import { saveClientSession, clearClientSession, isActiveStatus } from '../utils/clientSession';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export default function ClientQueuePage() {
  const { clientId } = useParams();
  const navigate = useNavigate();
  const [client, setClient] = useState(null);
  const [peopleAhead, setPeopleAhead] = useState(0);
  const [estimatedWait, setEstimatedWait] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const previousStatusRef = useRef(undefined);

  useEffect(() => {
    // Ask once so we can notify the client when the barber calls them
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
  }, []);

  useEffect(() => {
    fetchClientStatus();
    const interval = setInterval(fetchClientStatus, 2000); // Refresh every 2 seconds
    return () => clearInterval(interval);
  }, [clientId]);

  const notifyCalled = () => {
    toast.success("C'est ton tour ! 🔔", { duration: 6000 });

    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try {
        new Notification("C'est ton tour !", {
          body: 'Le barbier est prêt pour toi, rends-toi au poste.',
        });
      } catch (err) {
        // Notification constructor unsupported in this context — ignore
      }
    }

    if (navigator.vibrate) {
      try {
        navigator.vibrate([200, 100, 200]);
      } catch (err) {
        // best-effort, not blocking
      }
    }
  };

  const fetchClientStatus = async () => {
    try {
      const response = await axios.get(`${API_URL}/queue/${clientId}`);
      const nextClient = response.data.client;

      setClient(nextClient);
      setPeopleAhead(response.data.peopleAhead);
      setEstimatedWait(response.data.estimatedWait);
      setLoading(false);
      setNotFound(false);

      const previousStatus = previousStatusRef.current;
      if (previousStatus !== undefined && previousStatus !== 'called' && nextClient.status === 'called') {
        notifyCalled();
      }
      previousStatusRef.current = nextClient.status;

      if (isActiveStatus(nextClient.status)) {
        saveClientSession(nextClient);
      } else {
        clearClientSession();
      }

      // Check if service is completed
      if (nextClient.status === 'completed') {
        toast.success('Your service is complete!');
        setTimeout(() => navigate('/queue/join'), 3000);
      }
    } catch (error) {
      console.error('Error fetching status:', error);
      // Only treat this as "ticket not found" if we never successfully
      // loaded it — a transient blip while already tracking shouldn't
      // wipe the screen.
      if (!client) {
        clearClientSession();
        setLoading(false);
        setNotFound(true);
      }
    }
  };

  const handleConfirm = async () => {
    setActionLoading(true);
    try {
      await axios.patch(`${API_URL}/queue/${clientId}/status`, {
        status: 'confirmed',
      });
      toast.success('Appointment confirmed!');
      fetchClientStatus();
    } catch (error) {
      toast.error('Error confirming appointment');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDecline = async () => {
    if (!window.confirm('Are you sure you want to decline?')) return;

    setActionLoading(true);
    try {
      await axios.patch(`${API_URL}/queue/${clientId}/status`, {
        status: 'declined',
      });
      toast.success('You have been removed from the queue');
      setTimeout(() => navigate('/queue/join'), 2000);
    } catch (error) {
      toast.error('Error declining appointment');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
          <p>Loading your queue status...</p>
        </div>
      </div>
    );
  }

  if (notFound || !client) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg p-8 max-w-md text-center">
          <p className="text-slate-900 font-semibold text-lg mb-2">Ticket introuvable ou expiré</p>
          <p className="text-slate-600 text-sm mb-6">
            Ce lien n'est plus valide. Rejoins la file pour obtenir un nouveau ticket.
          </p>
          <button
            onClick={() => navigate('/queue/join')}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded transition-colors"
          >
            Rejoindre la file
          </button>
        </div>
      </div>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'waiting':
        return 'text-orange-600';
      case 'called':
        return 'text-blue-600';
      case 'confirmed':
        return 'text-green-600';
      case 'declined':
        return 'text-red-600';
      default:
        return 'text-slate-600';
    }
  };

  const getStatusBg = (status) => {
    switch (status) {
      case 'waiting':
        return 'bg-orange-50';
      case 'called':
        return 'bg-blue-50';
      case 'confirmed':
        return 'bg-green-50';
      case 'declined':
        return 'bg-red-50';
      default:
        return 'bg-slate-50';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-4">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="text-center text-white mb-8 pt-8">
          <h1 className="text-3xl font-bold">Your Queue Status</h1>
          <p className="text-slate-300 mt-2">Stay updated on your appointment</p>
        </div>

        {/* Main Status Card */}
        <div
          className={`${getStatusBg(
            client.status
          )} rounded-lg shadow-2xl p-8 mb-6 border-t-4 ${
            client.status === 'waiting'
              ? 'border-orange-500'
              : client.status === 'called'
              ? 'border-blue-500'
              : client.status === 'confirmed'
              ? 'border-green-500'
              : 'border-red-500'
          }`}
        >
          {/* Position Badge */}
          <div className="text-center mb-6">
            <div className="inline-block bg-white rounded-full p-4 mb-4">
              <Users className={`w-12 h-12 ${getStatusColor(client.status)}`} />
            </div>
            <p className="text-slate-600 text-sm uppercase tracking-wider">
              Position in Queue
            </p>
            <p className="text-5xl font-bold text-slate-900">#{client.position}</p>
          </div>

          {/* People Ahead */}
          <div className="bg-white rounded-lg p-4 mb-6 text-center">
            <p className="text-slate-600 text-sm mb-1">People Ahead</p>
            <p className="text-4xl font-bold text-slate-900">{peopleAhead}</p>
          </div>

          {/* Estimated Wait */}
          <div className="flex items-center justify-center gap-2 text-slate-700 mb-6">
            <Clock className="w-5 h-5" />
            <span>
              <span className="font-semibold">Estimated Wait:</span> {estimatedWait}
            </span>
          </div>

          {/* Status */}
          <div className="text-center mb-6">
            <span
              className={`inline-block px-4 py-2 rounded-full text-sm font-semibold ${
                client.status === 'waiting'
                  ? 'bg-orange-200 text-orange-800'
                  : client.status === 'called'
                  ? 'bg-blue-200 text-blue-800'
                  : client.status === 'confirmed'
                  ? 'bg-green-200 text-green-800'
                  : 'bg-red-200 text-red-800'
              }`}
            >
              {client.status.charAt(0).toUpperCase() + client.status.slice(1)}
            </span>
          </div>

          {/* Client Info */}
          <div className="bg-white bg-opacity-60 rounded-lg p-4 mb-6 text-center">
            <p className="text-slate-600 text-sm">Name</p>
            <p className="font-semibold text-slate-900 text-lg">{client.name}</p>
            <p className="text-slate-600 text-sm mt-3">Phone</p>
            <p className="font-semibold text-slate-900">{client.phone}</p>
          </div>
        </div>

        {/* Actions */}
        {client.status === 'waiting' && (
          <div className="space-y-3">
            <button
              onClick={handleConfirm}
              disabled={actionLoading}
              className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <Check className="w-5 h-5" />
              {actionLoading ? 'Processing...' : 'Confirm Appointment'}
            </button>

            <button
              onClick={handleDecline}
              disabled={actionLoading}
              className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <X className="w-5 h-5" />
              {actionLoading ? 'Processing...' : 'Decline'}
            </button>
          </div>
        )}

        {client.status === 'called' && (
          <div className="bg-blue-50 border-l-4 border-blue-600 p-4 rounded">
            <p className="text-blue-800 font-semibold">⏰ Your turn is coming!</p>
            <p className="text-blue-700 text-sm mt-2">
              Please prepare to get your haircut soon. Be ready!
            </p>
            <div className="mt-4 space-y-3">
              <button
                onClick={handleConfirm}
                disabled={actionLoading}
                className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold py-2 rounded-lg transition-colors"
              >
                {actionLoading ? 'Processing...' : 'I Am Ready'}
              </button>

              <button
                onClick={handleDecline}
                disabled={actionLoading}
                className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-semibold py-2 rounded-lg transition-colors"
              >
                {actionLoading ? 'Processing...' : 'I Am Not Ready'}
              </button>
            </div>
          </div>
        )}

        {client.status === 'confirmed' && (
          <div className="bg-green-50 border-l-4 border-green-600 p-4 rounded">
            <p className="text-green-800 font-semibold">✅ You are confirmed!</p>
            <p className="text-green-700 text-sm mt-2">
              The barber is ready for you. Please proceed to the station.
            </p>
          </div>
        )}

        {client.status === 'declined' && (
          <div className="bg-red-50 border-l-4 border-red-600 p-4 rounded text-center">
            <p className="text-red-800 font-semibold">❌ You have been removed from the queue</p>
            <button
              onClick={() => navigate('/queue/join')}
              className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition-colors"
            >
              Join Queue Again
            </button>
          </div>
        )}

        {client.status === 'completed' && (
          <div className="bg-green-50 border-l-4 border-green-600 p-4 rounded text-center">
            <p className="text-green-800 font-semibold">🎉 Service Complete!</p>
            <p className="text-green-700 text-sm mt-2">Thank you for your visit!</p>
          </div>
        )}

        {/* Refresh Indicator */}
        <p className="text-center text-slate-400 text-xs mt-6">
          Updates every 2 seconds
        </p>
      </div>
    </div>
  );
}
