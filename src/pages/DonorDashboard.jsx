import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { PlusIcon, ClipboardDocumentListIcon, TruckIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const DonorDashboard = () => {
  const [donations, setDonations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      console.log('📡 Fetching donations and requests...');
      const [donationsRes, requestsRes] = await Promise.all([
        axios.get('/api/donations/my'),
        axios.get('/api/requests/for-my-donations')
      ]);
      console.log('✅ Donations fetched:', donationsRes.data);
      console.log('✅ Requests fetched:', requestsRes.data);
      setDonations(donationsRes.data || []);
      setRequests(requestsRes.data || []);
    } catch (error) {
      console.error('❌ Error fetching data:', error.response?.data || error.message);
      const errorMsg = error.response?.data?.message || 'Failed to load data';
      toast.error(errorMsg);
      setDonations([]);
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  const validationSchema = Yup.object({
    foodType: Yup.string().required('Food type is required'),
    quantity: Yup.number().min(1, 'Quantity must be at least 1').required('Quantity is required'),
    unit: Yup.string().required('Unit is required'),
    expiryDate: Yup.date().min(new Date(), 'Expiry date must be in the future').required('Expiry date is required'),
    description: Yup.string().max(500, 'Description must not exceed 500 characters'),
    location: Yup.string().required('Location is required'),
  });

  const handleCreateDonation = async (values, { resetForm }) => {
    try {
      // Convert datetime-local to ISO format that backend expects
      const formattedValues = {
        ...values,
        expiryDate: new Date(values.expiryDate).toISOString()
      };
      
      console.log('📤 Sending donation:', formattedValues);
      const response = await axios.post('/api/donations', formattedValues);
      console.log('✅ Donation created:', response.data);
      
      toast.success(`Donation created: ${response.data.foodType} (${response.data.quantity} ${response.data.unit})`);
      setShowCreateForm(false);
      resetForm();
      
      console.log('🔄 Refreshing donations list...');
      await fetchData(); // Refresh the donation list
      console.log('✅ Donations list refreshed');
    } catch (error) {
      console.error('❌ Error creating donation:', error);
      const errorMsg = error.response?.data?.message || error.response?.data || 'Failed to create donation';
      toast.error(`Error: ${errorMsg}`);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'AVAILABLE': return 'bg-green-100 text-green-800';
      case 'REQUESTED': return 'bg-yellow-100 text-yellow-800';
      case 'APPROVED': return 'bg-blue-100 text-blue-800';
      case 'DELIVERED': return 'bg-purple-100 text-purple-800';
      case 'EXPIRED': return 'bg-red-100 text-red-800';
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
      <div className="flex items-center justify-between bg-gradient-to-r from-orange-600 to-orange-500 rounded-lg p-6 mb-6 text-white shadow-lg">
        <div>
          <h1 className="text-4xl font-bold">Donor Dashboard</h1>
          <p className="text-orange-100 text-sm mt-2">Share & Contribute Food Donations</p>
        </div>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="inline-flex items-center px-4 py-2 border border-white/30 text-sm font-medium rounded-md text-white bg-orange-500 hover:bg-orange-600"
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          Add Donation
        </button>
      </div>

      {/* Create Donation Form */}
      {showCreateForm && (
        <div className="bg-gradient-to-br from-orange-50 to-yellow-50 rounded-lg shadow-lg p-6 border border-orange-200">
          <h2 className="text-lg font-bold text-orange-900 mb-4">Create New Donation</h2>
          <Formik
            initialValues={{
              foodType: '',
              quantity: '',
              unit: 'kg',
              expiryDate: '',
              description: '',
              location: ''
            }}
            validationSchema={validationSchema}
            onSubmit={handleCreateDonation}
          >
            <Form className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-orange-900">Food Type</label>
                <Field
                  type="text"
                  name="foodType"
                  className="mt-1 block w-full px-3 py-2 border border-orange-300 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500"
                />
                <ErrorMessage name="foodType" component="div" className="mt-1 text-sm text-red-600" />
              </div>

              <div>
                <label className="block text-sm font-medium text-orange-900">Quantity</label>
                <Field
                  type="number"
                  name="quantity"
                  className="mt-1 block w-full px-3 py-2 border border-orange-300 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500"
                />
                <ErrorMessage name="quantity" component="div" className="mt-1 text-sm text-red-600" />
              </div>

              <div>
                <label className="block text-sm font-medium text-orange-900">Unit</label>
                <Field
                  as="select"
                  name="unit"
                  className="mt-1 block w-full px-3 py-2 border border-orange-300 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500"
                >
                  <option value="kg">Kilograms (kg)</option>
                  <option value="lbs">Pounds (lbs)</option>
                  <option value="pieces">Pieces</option>
                  <option value="liters">Liters</option>
                </Field>
                <ErrorMessage name="unit" component="div" className="mt-1 text-sm text-red-600" />
              </div>

              <div>
                <label className="block text-sm font-medium text-orange-900">Expiry Date</label>
                <Field
                  type="datetime-local"
                  name="expiryDate"
                  className="mt-1 block w-full px-3 py-2 border border-orange-300 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500"
                />
                <ErrorMessage name="expiryDate" component="div" className="mt-1 text-sm text-red-600" />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-orange-900">Location</label>
                <Field
                  type="text"
                  name="location"
                  className="mt-1 block w-full px-3 py-2 border border-orange-300 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500"
                />
                <ErrorMessage name="location" component="div" className="mt-1 text-sm text-red-600" />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-orange-900">Description (Optional)</label>
                <Field
                  as="textarea"
                  name="description"
                  rows="3"
                  className="mt-1 block w-full px-3 py-2 border border-orange-300 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500"
                />
                <ErrorMessage name="description" component="div" className="mt-1 text-sm text-red-600" />
              </div>

              <div className="md:col-span-2 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="px-4 py-2 border border-orange-300 rounded-md text-sm font-medium text-orange-700 hover:bg-orange-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-orange-600 hover:bg-orange-700"
                >
                  Create Donation
                </button>
              </div>
            </Form>
          </Formik>
        </div>
      )}

      {/* My Donations */}
      <div className="bg-white rounded-lg shadow overflow-hidden border-t-4 border-orange-500">
        <div className="px-6 py-4 border-b border-orange-200 bg-orange-50">
          <h2 className="text-lg font-bold text-orange-900 flex items-center">
            <ClipboardDocumentListIcon className="h-5 w-5 mr-2 text-orange-600" />
            My Donations
          </h2>
        </div>
        {donations.length === 0 ? (
          <div className="px-6 py-8 text-center text-gray-500">
            <p>No donations yet. Click "Add Donation" to create your first donation.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-orange-100">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-orange-900 uppercase tracking-wider">
                    Food Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-orange-900 uppercase tracking-wider">
                    Quantity
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-orange-900 uppercase tracking-wider">
                    Expiry Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-orange-900 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-orange-900 uppercase tracking-wider">
                    Created
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {donations.map((donation) => (
                  <tr key={donation.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {donation.foodType}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {donation.quantity} {donation.unit}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(donation.expiryDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(donation.status)}`}>
                        {donation.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(donation.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Requests for My Donations */}
      <div className="bg-white rounded-lg shadow overflow-hidden border-t-4 border-amber-500">
        <div className="px-6 py-4 border-b border-amber-200 bg-amber-50">
          <h2 className="text-lg font-bold text-amber-900 flex items-center">
            <TruckIcon className="h-5 w-5 mr-2 text-amber-600" />
            Requests for My Donations
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-amber-100">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-amber-900 uppercase tracking-wider">
                  Recipient
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-amber-900 uppercase tracking-wider">
                  Food Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-amber-900 uppercase tracking-wider">
                  Requested Quantity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-amber-900 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-amber-900 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {requests.map((request) => (
                <tr key={request.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {request.recipientName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {request.foodType}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {request.requestedQuantity}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(request.status)}`}>
                      {request.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {request.status === 'PENDING' && (
                      <div className="space-x-2">
                        <button
                          onClick={() => handleUpdateRequestStatus(request.id, 'APPROVED')}
                          className="text-green-600 hover:text-green-900"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleUpdateRequestStatus(request.id, 'REJECTED')}
                          className="text-red-600 hover:text-red-900"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  async function handleUpdateRequestStatus(requestId, status) {
    try {
      await axios.put(`/api/requests/${requestId}/status?status=${status}`);
      toast.success(`Request ${status.toLowerCase()} successfully!`);
      fetchData();
    } catch (error) {
      toast.error('Failed to update request status');
    }
  }
};

export default DonorDashboard;