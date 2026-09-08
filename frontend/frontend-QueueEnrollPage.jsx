import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Html5QrcodeScanner } from 'html5-qrcode';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Scissors, Upload } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export default function QueueEnrollPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState('choice'); // choice, scanner, manual, enrolled
  const [manualData, setManualData] = useState({ name: '', phone: '' });
  const [enrolledClient, setEnrolledClient] = useState(null);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (step === 'scanner') {
      const scanner = new Html5QrcodeScanner('qr-reader', {
        fps: 10,
        qrbox: { width: 250, height: 250 },
      }, false);

      scanner.render(onQrSuccess, onQrError);

      function onQrSuccess(decodedText) {
        scanner.clear();
        setStep('enrolled');
      }

      function onQrError(err) {
        // Ignore errors during scanning
      }

      return () => {
        try {
          scanner.clear();
        } catch (err) {
          // Ignore cleanup errors
        }
      };
    }
  }, [step]);

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    if (!manualData.name || !manualData.phone) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/queue/enroll`, {
        name: manualData.name,
        phone: manualData.phone,
        serviceId: 1,
      });

      setEnrolledClient(response.data);
      setStep('enrolled');
      toast.success(response.data.message);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error enrolling in queue');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckStatus = async () => {
    if (enrolledClient?.client?.id) {
      navigate(`/client/queue/${enrolledClient.client.id}`);
    }
  };

  if (step === 'choice') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="flex justify-center mb-8">
            <div className="bg-blue-600 p-3 rounded-full">
              <Scissors className="w-8 h-8 text-white" />
            </div>
          </div>

          <h1 className="text-3xl font-bold text-white text-center mb-2">
            Join Our Queue
          </h1>
          <p className="text-center text-slate-300 mb-8">
            Choose how you'd like to enroll
          </p>

          <div className="space-y-4">
            <button
              onClick={() => setStep('scanner')}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <Upload className="w-5 h-5" />
              Scan QR Code
            </button>

            <button
              onClick={() => setStep('manual')}
              className="w-full bg-slate-700 hover:bg-slate-600 text-white font-semibold py-4 rounded-lg transition-colors"
            >
              Enter Phone Number
            </button>
          </div>

          <div className="mt-8 p-4 bg-slate-700 rounded-lg">
            <p className="text-sm text-slate-300">
              💡 Scan the QR code at the barbershop entrance or enter your phone number to join the queue.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'scanner') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <h1 className="text-2xl font-bold text-white text-center mb-4">
            Scan QR Code
          </h1>
          <div id="qr-reader" className="w-full bg-white rounded-lg overflow-hidden"></div>

          <button
            onClick={() => setStep('choice')}
            className="w-full mt-4 bg-slate-700 hover:bg-slate-600 text-white font-semibold py-2 rounded-lg transition-colors"
          >
            Back
          </button>
        </div>
      </div>
    );
  }

  if (step === 'manual') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-lg shadow-xl p-8">
          <h1 className="text-2xl font-bold text-slate-900 mb-6">
            Enroll in Queue
          </h1>

          <form onSubmit={handleManualSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Your Name
              </label>
              <input
                type="text"
                value={manualData.name}
                onChange={(e) =>
                  setManualData((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="John Doe"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={manualData.phone}
                onChange={(e) =>
                  setManualData((prev) => ({ ...prev, phone: e.target.value }))
                }
                placeholder="+1234567890"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-2 rounded-lg transition-colors"
            >
              {loading ? 'Enrolling...' : 'Join Queue'}
            </button>
          </form>

          <button
            onClick={() => setStep('choice')}
            className="w-full mt-4 bg-slate-200 hover:bg-slate-300 text-slate-900 font-semibold py-2 rounded-lg transition-colors"
          >
            Back
          </button>
        </div>
      </div>
    );
  }

  // Enrolled Step
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-xl p-8 text-center">
        <div className="flex justify-center mb-4">
          <div className="bg-green-600 p-3 rounded-full">
            <Scissors className="w-8 h-8 text-white" />
          </div>
        </div>

        <h1 className="text-2xl font-bold text-slate-900 mb-2">
          Enrolled! ✅
        </h1>

        <div className="bg-blue-50 p-4 rounded-lg mb-6">
          <p className="text-slate-700">
            You're #{enrolledClient?.client?.position} in line
          </p>
          <p className="text-2xl font-bold text-blue-600 mt-2">
            {enrolledClient?.client?.position - 1 || 0} people ahead
          </p>
          <p className="text-slate-600 text-sm mt-2">
            Estimated wait time: ~{Math.ceil((enrolledClient?.client?.position - 1) * 20)} minutes
          </p>
        </div>

        <div className="bg-slate-100 p-4 rounded-lg mb-6">
          <p className="text-sm text-slate-600">Name:</p>
          <p className="font-semibold text-slate-900">{enrolledClient?.client?.name}</p>
          <p className="text-sm text-slate-600 mt-3">Phone:</p>
          <p className="font-semibold text-slate-900">{enrolledClient?.client?.phone}</p>
        </div>

        <button
          onClick={handleCheckStatus}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition-colors mb-3"
        >
          Check Queue Status
        </button>

        <button
          onClick={() => {
            setStep('choice');
            setManualData({ name: '', phone: '' });
            setEnrolledClient(null);
          }}
          className="w-full bg-slate-200 hover:bg-slate-300 text-slate-900 font-semibold py-2 rounded-lg transition-colors"
        >
          Enroll Another
        </button>
      </div>
    </div>
  );
}
