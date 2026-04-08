import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ClipboardDocumentListIcon, TruckIcon, PlusIcon, MapPinIcon, CalendarIcon, PhoneIcon, UserIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const RecipientDashboard = () => {
  const [availableDonations, setAvailableDonations] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [trackingOrders, setTrackingOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [requestReason, setRequestReason] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      console.log('📡 Fetching recipient dashboard data...');
      const [donationsRes, requestsRes, trackingRes] = await Promise.all([
        axios.get(`/api/donations/available?search=${searchTerm}`),
        axios.get('/api/requests/my'),
        axios.get('/api/logistics/my-tracking').catch(() => ({ data: [] }))
      ]);
      console.log('✅ Available donations fetched:', donationsRes.data);
      console.log('✅ My requests fetched:', requestsRes.data);
      console.log('✅ Tracking orders fetched:', trackingRes.data);
      setAvailableDonations(donationsRes.data || []);
      setMyRequests(requestsRes.data || []);
      setTrackingOrders(trackingRes.data || []);
    } catch (error) {
      console.error('❌ Error fetching data:', error.response?.data || error.message);
      const errorMsg = error.response?.data?.message || 'Failed to load data';
      toast.error(errorMsg);
      setAvailableDonations([]);
      setMyRequests([]);
      setTrackingOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      fetchData();
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [searchTerm]);

  const handleCreateRequest = async (donationId, requestedQuantity, reason = '') => {
    try {
      console.log('📤 Creating request for donation:', { donationId, requestedQuantity, reason });
      const response = await axios.post('/api/requests', {
        donationId,
        requestedQuantity,
        notes: reason
      });
      console.log('✅ Request created:', response.data);
      toast.success('Request created successfully!');
      console.log('🔄 Refreshing recipient dashboard...');
      setShowRequestModal(false);
      setRequestReason('');
      setSelectedDonation(null);
      await fetchData();
      console.log('✅ Dashboard refreshed');
    } catch (error) {
      console.error('❌ Error creating request:', error);
      const errorMsg = error.response?.data?.message || error.response?.data || 'Failed to create request';
      toast.error(`Error: ${errorMsg}`);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'APPROVED': return 'bg-blue-100 text-blue-800';
      case 'REJECTED': return 'bg-red-100 text-red-800';
      case 'COMPLETED': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDeliveryStatusColor = (status) => {
    switch (status) {
      case 'PENDING': return 'bg-gray-100 text-gray-800';
      case 'ASSIGNED': return 'bg-blue-100 text-blue-800';
      case 'PICKED_UP': return 'bg-yellow-100 text-yellow-800';
      case 'IN_TRANSIT': return 'bg-orange-100 text-orange-800';
      case 'DELIVERED': return 'bg-green-100 text-green-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-gradient-to-r from-teal-600 to-emerald-600 rounded-lg p-6 mb-6 text-white shadow-lg">
        <div>
          <h1 className="text-4xl font-bold">Recipient Dashboard</h1>
          <p className="text-teal-100 text-sm mt-2">Request & Receive Food Assistance</p>
        </div>
        <ClipboardDocumentListIcon className="h-16 w-16 text-teal-200/30" />
      </div>

      {/* Available Donations */}
      <div className="bg-white rounded-lg shadow overflow-hidden border-t-4 border-teal-500">
        <div className="px-6 py-4 border-b border-teal-200 bg-teal-50">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-teal-900 flex items-center">
              <ClipboardDocumentListIcon className="h-5 w-5 mr-2 text-teal-600" />
              Available Food Donations
            </h2>
            <div className="flex items-center space-x-4">
              <input
                type="text"
                placeholder="Search donations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="px-3 py-2 border border-teal-300 rounded-md text-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500"
              />
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-teal-100">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-teal-900 uppercase tracking-wider">
                  Donor
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-teal-900 uppercase tracking-wider">
                  Food Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-teal-900 uppercase tracking-wider">
                  Quantity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-teal-900 uppercase tracking-wider">
                  Expiry Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-teal-900 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-teal-900 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {availableDonations.map((donation) => (
                <tr key={donation.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {donation.donorName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {donation.foodType}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {donation.quantity} {donation.unit}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(donation.expiryDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {donation.location}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => {
                        setSelectedDonation(donation);
                        setShowRequestModal(true);
                      }}
                      className="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-teal-600 hover:bg-teal-700"
                    >
                      <PlusIcon className="h-4 w-4 mr-1" />
                      Request
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {availableDonations.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No available donations found.
            </div>
          )}
        </div>
      </div>

      {/* My Requests */}
      <div className="bg-white rounded-lg shadow overflow-hidden border-t-4 border-emerald-500">
        <div className="px-6 py-4 border-b border-emerald-200 bg-emerald-50">
          <h2 className="text-lg font-bold text-emerald-900 flex items-center">
            <TruckIcon className="h-5 w-5 mr-2 text-emerald-600" />
            My Requests
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-emerald-100">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-emerald-900 uppercase tracking-wider">
                  Food Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-emerald-900 uppercase tracking-wider">
                  Requested Quantity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-emerald-900 uppercase tracking-wider">
                  Reason
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-emerald-900 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-emerald-900 uppercase tracking-wider">
                  Created
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {myRequests.map((request) => (
                <tr key={request.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {request.foodType}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {request.requestedQuantity}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 max-w-md truncate">
                    {request.notes || request.reason || 'No reason provided'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(request.status)}`}>
                      {request.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(request.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {myRequests.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No requests found. Browse available donations to make a request.
            </div>
          )}
        </div>
      </div>

      {/* Track My Food */}
      {trackingOrders.length > 0 && (
        <div className="bg-white rounded-lg shadow overflow-hidden border-t-4 border-cyan-500">
          <div className="px-6 py-4 border-b border-cyan-200 bg-cyan-50">
            <h2 className="text-lg font-bold text-cyan-900 flex items-center">
              <MapPinIcon className="h-5 w-5 mr-2 text-cyan-600" />
              Track My Food
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-6">
            {trackingOrders.map((order) => (
              <div key={order.id} className="border-2 border-cyan-200 rounded-lg p-4 bg-cyan-50">
                <div className="mb-3">
                  <h3 className="text-md font-bold text-cyan-900">{order.foodType}</h3>
                  <p className="text-sm text-cyan-600">Request ID: {order.requestId}</p>
                </div>

                <div className="mb-3 pb-3 border-b border-cyan-200">
                  <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${getDeliveryStatusColor(order.deliveryStatus)}`}>
                    {order.deliveryStatus.replace('_', ' ')}
                  </span>
                </div>

                {order.driverName && (
                  <div className="space-y-2 text-sm mb-3">
                    <div className="flex items-center text-cyan-900">
                      <UserIcon className="h-4 w-4 mr-2 text-cyan-600" />
                      <span>{order.driverName}</span>
                    </div>
                    {order.driverPhone && (
                      <div className="flex items-center text-gray-700">
                        <PhoneIcon className="h-4 w-4 mr-2 text-gray-400" />
                        <span>{order.driverPhone}</span>
                      </div>
                    )}
                    {order.vehicleNumber && (
                      <div className="flex items-center text-gray-700">
                        <TruckIcon className="h-4 w-4 mr-2 text-gray-400" />
                        <span>{order.vehicleNumber}</span>
                      </div>
                    )}
                  </div>
                )}

                <div className="space-y-2 text-sm">
                  {order.pickupLocation && (
                    <div className="flex items-start text-gray-700">
                      <MapPinIcon className="h-4 w-4 mr-2 text-gray-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-gray-600">Pickup</p>
                        <p>{order.pickupLocation}</p>
                        {order.pickupTime && <p className="text-xs text-gray-500">{new Date(order.pickupTime).toLocaleString()}</p>}
                      </div>
                    </div>
                  )}

                  {order.deliveryLocation && (
                    <div className="flex items-start text-gray-700">
                      <MapPinIcon className="h-4 w-4 mr-2 text-gray-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-gray-600">Delivery</p>
                        <p>{order.deliveryLocation}</p>
                        {order.deliveryTime && <p className="text-xs text-gray-500">{new Date(order.deliveryTime).toLocaleString()}</p>}
                      </div>
                    </div>
                  )}
                </div>

                {order.notes && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <p className="text-xs text-gray-600 font-medium">Notes</p>
                    <p className="text-xs text-gray-700">{order.notes}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Request Reason Modal */}
      {showRequestModal && selectedDonation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full border-t-4 border-teal-500">
            <div className="px-6 py-4 border-b border-teal-200 bg-teal-50">
              <h3 className="text-lg font-bold text-teal-900">
                Request {selectedDonation.foodType}
              </h3>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div>
                <h4 className="text-sm font-medium text-teal-900 mb-2">Details</h4>
                <div className="bg-teal-50 rounded p-3 text-sm text-teal-700 border border-teal-200">
                  <p><span className="font-medium">Food Type:</span> {selectedDonation.foodType}</p>
                  <p><span className="font-medium">Available Quantity:</span> {selectedDonation.quantity} {selectedDonation.unit}</p>
                  <p><span className="font-medium">From:</span> {selectedDonation.donorName}</p>
                </div>
              </div>

              <div>
                <label htmlFor="reason" className="block text-sm font-medium text-teal-900 mb-2">
                  Why do you need this food? <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="reason"
                  value={requestReason}
                  onChange={(e) => setRequestReason(e.target.value)}
                  placeholder="Please tell us why you need this food (e.g., family size, emergency situation, dietary needs, etc.)"
                  className="block w-full px-3 py-2 border border-teal-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 text-sm"
                  rows="4"
                />
                <p className="mt-1 text-xs text-teal-600">
                  {requestReason.length}/200 characters
                </p>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-teal-200 flex justify-end space-x-3 bg-teal-50">
              <button
                onClick={() => {
                  setShowRequestModal(false);
                  setRequestReason('');
                  setSelectedDonation(null);
                }}
                className="px-4 py-2 border border-teal-300 rounded-md text-sm font-medium text-teal-700 hover:bg-teal-100"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!requestReason.trim()) {
                    toast.error('Please provide a reason for your request');
                    return;
                  }
                  handleCreateRequest(
                    selectedDonation.id,
                    selectedDonation.quantity,
                    requestReason
                  );
                }}
                className="px-4 py-2 bg-teal-600 text-white rounded-md text-sm font-medium hover:bg-teal-700"
              >
                Submit Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecipientDashboard;