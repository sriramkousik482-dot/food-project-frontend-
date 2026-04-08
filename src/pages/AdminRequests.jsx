import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const AdminRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      console.log('📡 Fetching all requests...');
      const response = await axios.get('/api/requests');
      console.log('✅ Requests fetched:', response.data);
      setRequests(response.data || []);
    } catch (error) {
      console.error('❌ Error fetching requests:', error);
      const errorMsg = error.response?.data?.message || 'Failed to load requests';
      toast.error(errorMsg);
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveRequest = async (requestId) => {
    try {
      console.log('📡 Approving request:', requestId);
      await axios.put(`/api/requests/${requestId}/status?status=APPROVED`);
      console.log('✅ Request approved successfully');
      toast.success('Request approved');
      fetchRequests();
    } catch (error) {
      console.error('❌ Error approving request:', error);
      toast.error('Failed to approve request');
    }
  };

  const handleRejectRequest = async (requestId) => {
    try {
      console.log('📡 Rejecting request:', requestId);
      await axios.put(`/api/requests/${requestId}/status?status=REJECTED`);
      console.log('✅ Request rejected successfully');
      toast.success('Request rejected');
      fetchRequests();
    } catch (error) {
      console.error('❌ Error rejecting request:', error);
      toast.error('Failed to reject request');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'APPROVED': return 'bg-green-100 text-green-800';
      case 'REJECTED': return 'bg-red-100 text-red-800';
      case 'COMPLETED': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">All Requests</h1>
      </div>

      {/* Requests Table */}
      <div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-700/50">
            <thead className="bg-slate-700/30">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Recipient</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Food Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Requested Qty</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Reason</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Created</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {requests.map((request) => (
                <tr key={request.id} className="hover:bg-slate-700/20 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{request.recipientName || request.recipient?.name || 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">{request.foodType || request.donation?.foodType || 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">{request.requestedQuantity}</td>
                  <td className="px-6 py-4 text-sm text-slate-300 max-w-xs">
                    <div className="bg-slate-700/40 rounded p-2 text-slate-200 border-l-2 border-emerald-400">
                      {request.notes || request.reason || 'No reason provided'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(request.status)}`}>
                      {request.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                    {new Date(request.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    {request.status === 'PENDING' && (
                      <>
                        <button
                          onClick={() => handleApproveRequest(request.id)}
                          className="inline-flex items-center px-3 py-1 text-green-400 hover:text-green-300 transition-colors"
                        >
                          <CheckCircleIcon className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => handleRejectRequest(request.id)}
                          className="inline-flex items-center px-3 py-1 text-red-400 hover:text-red-300 transition-colors"
                        >
                          <XCircleIcon className="h-5 w-5" />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {requests.length === 0 && (
          <div className="text-center py-8 text-slate-400">
            No requests found.
          </div>
        )}
      </div>

      <div className="text-sm text-slate-400">
        Total requests: {requests.length}
      </div>
    </div>
  );
};

export default AdminRequests;
