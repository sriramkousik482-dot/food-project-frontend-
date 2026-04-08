import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Line, Bar, Pie } from 'react-chartjs-2';
import toast from 'react-hot-toast';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const AdminAnalytics = () => {
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      console.log('📡 Fetching analytics data...');
      
      // Fetch all analytics data in parallel
      const [summaryRes, donationStatusRes, requestStatusRes] = await Promise.all([
        axios.get('/api/analytics/summary'),
        axios.get('/api/analytics/donation-status'),
        axios.get('/api/analytics/request-status')
      ]);

      // Transform the response data
      const donationsByStatus = {};
      const requestsByStatus = {};

      // Transform donation status data
      summaryRes.data.donationStatusDistribution = donationStatusRes.data;
      donationStatusRes.data.forEach(item => {
        donationsByStatus[item.label] = item.value;
      });

      // Transform request status data
      summaryRes.data.requestStatusDistribution = requestStatusRes.data;
      requestStatusRes.data.forEach(item => {
        requestsByStatus[item.label] = item.value;
      });

      summaryRes.data.donationsByStatus = donationsByStatus;
      summaryRes.data.requestsByStatus = requestsByStatus;

      console.log('✅ Analytics fetched:', summaryRes.data);
      setAnalyticsData(summaryRes.data);
    } catch (error) {
      console.error('❌ Error fetching analytics:', error);
      const errorMsg = error.response?.data?.message || 'Failed to load analytics';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  const StatCard = ({ title, value }) => (
    <div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 rounded-lg p-6">
      <p className="text-slate-300 text-sm font-medium">{title}</p>
      <p className="text-white text-3xl font-bold mt-2">{value}</p>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Analytics</h1>
      </div>

      {/* Stats Grid */}
      {analyticsData && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Users"
            value={analyticsData.totalUsers || 0}
          />
          <StatCard
            title="Total Donations"
            value={analyticsData.totalDonations || 0}
          />
          <StatCard
            title="Total Requests"
            value={analyticsData.totalRequests || 0}
          />
          <StatCard
            title="Pending Requests"
            value={analyticsData.pendingRequests || 0}
          />
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Donations by Status */}
        <div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Donation Status Distribution</h3>
          <div className="h-64">
            {analyticsData?.donationsByStatus && (
              <Bar
                data={{
                  labels: Object.keys(analyticsData.donationsByStatus),
                  datasets: [
                    {
                      label: 'Count',
                      data: Object.values(analyticsData.donationsByStatus),
                      backgroundColor: [
                        'rgba(16, 185, 129, 0.8)',
                        'rgba(59, 130, 246, 0.8)',
                        'rgba(168, 85, 247, 0.8)',
                        'rgba(236, 72, 153, 0.8)',
                        'rgba(248, 113, 113, 0.8)',
                        'rgba(251, 146, 60, 0.8)',
                      ],
                      borderColor: [
                        'rgba(16, 185, 129, 1)',
                        'rgba(59, 130, 246, 1)',
                        'rgba(168, 85, 247, 1)',
                        'rgba(236, 72, 153, 1)',
                        'rgba(248, 113, 113, 1)',
                        'rgba(251, 146, 60, 1)',
                      ],
                      borderWidth: 1,
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { display: false },
                  },
                  scales: {
                    y: {
                      ticks: { color: '#cbd5e1' },
                      grid: { color: 'rgba(100, 116, 139, 0.1)' },
                    },
                    x: {
                      ticks: { color: '#cbd5e1' },
                      grid: { color: 'rgba(100, 116, 139, 0.1)' },
                    },
                  },
                }}
              />
            )}
          </div>
        </div>

        {/* Requests by Status */}
        <div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Request Status Distribution</h3>
          <div className="h-64">
            {analyticsData?.requestsByStatus && (
              <Pie
                data={{
                  labels: Object.keys(analyticsData.requestsByStatus),
                  datasets: [
                    {
                      data: Object.values(analyticsData.requestsByStatus),
                      backgroundColor: [
                        'rgba(251, 191, 36, 0.8)',
                        'rgba(16, 185, 129, 0.8)',
                        'rgba(248, 113, 113, 0.8)',
                        'rgba(59, 130, 246, 0.8)',
                      ],
                      borderColor: [
                        'rgba(251, 191, 36, 1)',
                        'rgba(16, 185, 129, 1)',
                        'rgba(248, 113, 113, 1)',
                        'rgba(59, 130, 246, 1)',
                      ],
                      borderWidth: 1,
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      labels: { color: '#cbd5e1' },
                    },
                  },
                }}
              />
            )}
          </div>
        </div>
      </div>

      {/* Additional Info */}
      <div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <p className="text-slate-400 text-sm">Total Users</p>
            <p className="text-white text-2xl font-bold">{analyticsData?.totalUsers || 0}</p>
          </div>
          <div>
            <p className="text-slate-400 text-sm">Active Donations</p>
            <p className="text-white text-2xl font-bold">{analyticsData?.totalDonations || 0}</p>
          </div>
          <div>
            <p className="text-slate-400 text-sm">Active Requests</p>
            <p className="text-white text-2xl font-bold">{analyticsData?.totalRequests || 0}</p>
          </div>
          <div>
            <p className="text-slate-400 text-sm">Pending</p>
            <p className="text-white text-2xl font-bold">{analyticsData?.pendingRequests || 0}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;
