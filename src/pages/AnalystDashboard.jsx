import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { ChartBarIcon, ArrowTrendingUpIcon, UsersIcon, ClipboardDocumentListIcon } from '@heroicons/react/24/outline';

const AnalystDashboard = () => {
  const [analyticsData, setAnalyticsData] = useState(null);
  const [chartData, setChartData] = useState({
    donationStatus: [],
    requestStatus: [],
    userRoles: [],
    timeSeries: [],
    topFoodTypes: [],
    topLocations: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const fetchAnalyticsData = async () => {
    try {
      const [
        summaryRes,
        donationStatusRes,
        requestStatusRes,
        userRolesRes,
        timeSeriesRes,
        topFoodTypesRes,
        topLocationsRes
      ] = await Promise.all([
        axios.get('/api/analytics/summary'),
        axios.get('/api/analytics/donation-status'),
        axios.get('/api/analytics/request-status'),
        axios.get('/api/analytics/user-roles'),
        axios.get('/api/analytics/time-series?days=30'),
        axios.get('/api/analytics/top-food-types'),
        axios.get('/api/analytics/top-locations')
      ]);

      setAnalyticsData(summaryRes.data);
      setChartData({
        donationStatus: donationStatusRes.data,
        requestStatus: requestStatusRes.data,
        userRoles: userRolesRes.data,
        timeSeries: timeSeriesRes.data,
        topFoodTypes: topFoodTypesRes.data,
        topLocations: topLocationsRes.data
      });
    } catch (error) {
      console.error('Error fetching analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  const StatCard = ({ title, value, icon: Icon, color }) => (
    <div className={`bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg shadow p-6 border-l-4 ${color} border-b border-gray-200`}>
      <div className="flex items-center">
        <div className="flex-shrink-0">
          <Icon className={`h-8 w-8 ${color.replace('border-', 'text-')}`} />
        </div>
        <div className="ml-5 w-0 flex-1">
          <dl>
            <dt className="text-sm font-medium text-purple-600 truncate">{title}</dt>
            <dd className="text-lg font-bold text-indigo-900">{value}</dd>
          </dl>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg p-6 mb-6 text-white shadow-lg">
        <div>
          <h1 className="text-4xl font-bold">Analytics Dashboard</h1>
          <p className="text-indigo-100 text-sm mt-2">System Insights & Performance Metrics</p>
        </div>
        <ChartBarIcon className="h-16 w-16 text-indigo-200/30" />
      </div>

      {/* Summary Stats */}
      {analyticsData && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Users"
            value={analyticsData.totalUsers}
            icon={UsersIcon}
            color="border-indigo-500"
          />
          <StatCard
            title="Total Donations"
            value={analyticsData.totalDonations}
            icon={ClipboardDocumentListIcon}
            color="border-purple-500"
          />
          <StatCard
            title="Food Saved (kg)"
            value={analyticsData.totalFoodSaved}
            icon={ArrowTrendingUpIcon}
            color="border-violet-500"
          />
          <StatCard
            title="Completed Deliveries"
            value={analyticsData.deliveredLogistics}
            icon={ChartBarIcon}
            color="border-fuchsia-500"
          />
        </div>
      )}

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Donation Status Distribution */}
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg shadow p-6 border border-indigo-200">
          <h3 className="text-lg font-bold text-indigo-900 mb-4">Donation Status Distribution</h3>
          <BarChart width={400} height={300} data={chartData.donationStatus}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e0c3fc" />
            <XAxis dataKey="label" stroke="#6366f1" />
            <YAxis stroke="#6366f1" />
            <Tooltip contentStyle={{ backgroundColor: '#f5f3ff', border: '1px solid #c4b5fd' }} />
            <Bar dataKey="value" fill="#8b5cf6" />
          </BarChart>
        </div>

        {/* Request Status Distribution */}
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg shadow p-6 border border-indigo-200">
          <h3 className="text-lg font-bold text-indigo-900 mb-4">Request Status Distribution</h3>
          <PieChart width={400} height={300}>
            <Pie
              data={chartData.requestStatus}
              cx={200}
              cy={150}
              labelLine={false}
              label={({ label, percent }) => `${label} ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {chartData.requestStatus.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </div>

        {/* User Roles Distribution */}
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg shadow p-6 border border-indigo-200">
          <h3 className="text-lg font-bold text-indigo-900 mb-4">User Roles Distribution</h3>
          <BarChart width={400} height={300} data={chartData.userRoles}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e0c3fc" />
            <XAxis dataKey="label" stroke="#6366f1" />
            <YAxis stroke="#6366f1" />
            <Tooltip contentStyle={{ backgroundColor: '#f5f3ff', border: '1px solid #c4b5fd' }} />
            <Bar dataKey="value" fill="#a78bfa" />
          </BarChart>
        </div>

        {/* Top Food Types */}
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg shadow p-6 border border-indigo-200">
          <h3 className="text-lg font-bold text-indigo-900 mb-4">Top Food Types</h3>
          <BarChart width={400} height={300} data={chartData.topFoodTypes}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e0c3fc" />
            <XAxis dataKey="label" stroke="#6366f1" />
            <YAxis stroke="#6366f1" />
            <Tooltip contentStyle={{ backgroundColor: '#f5f3ff', border: '1px solid #c4b5fd' }} />
            <Bar dataKey="value" fill="#c084fc" />
          </BarChart>
        </div>
      </div>

      {/* Time Series Chart */}
      <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg shadow p-6 border border-indigo-200">
        <h3 className="text-lg font-bold text-indigo-900 mb-4">Activity Over Time (Last 30 Days)</h3>
        <LineChart width={800} height={400} data={chartData.timeSeries}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e0c3fc" />
          <XAxis dataKey="date" stroke="#6366f1" />
          <YAxis stroke="#6366f1" />
          <Tooltip contentStyle={{ backgroundColor: '#f5f3ff', border: '1px solid #c4b5fd' }} />
          <Legend />
          <Line type="monotone" dataKey="donations" stroke="#8b5cf6" name="Donations" strokeWidth={2} />
          <Line type="monotone" dataKey="requests" stroke="#a78bfa" name="Requests" strokeWidth={2} />
          <Line type="monotone" dataKey="deliveries" stroke="#c084fc" name="Deliveries" strokeWidth={2} />
        </LineChart>
      </div>

      {/* Top Locations */}
      <div className="bg-white rounded-lg shadow overflow-hidden border-t-4 border-indigo-500">
        <div className="px-6 py-4 border-b border-indigo-200 bg-indigo-50">
          <h3 className="text-lg font-bold text-indigo-900 mb-0">Top Locations</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-indigo-100">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-indigo-900 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-indigo-900 uppercase tracking-wider">
                  Count
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {chartData.topLocations.map((location, index) => (
                <tr key={index} className="hover:bg-indigo-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {location.label}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {location.value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AnalystDashboard;