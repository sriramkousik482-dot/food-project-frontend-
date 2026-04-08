import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Routes, Route } from 'react-router-dom';
import {
  UsersIcon,
  ClipboardDocumentListIcon,
  TruckIcon,
  ChartBarIcon,
  UserGroupIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import AdminUsers from './AdminUsers';
import AdminDonations from './AdminDonations';
import AdminRequests from './AdminRequests';
import AdminAnalytics from './AdminAnalytics';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalDonations: 0,
    totalRequests: 0,
    pendingRequests: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      console.log('📡 Fetching admin stats...');
      const response = await axios.get('/api/analytics/summary');
      console.log('✅ Stats fetched:', response.data);
      setStats(response.data);
    } catch (error) {
      console.error('❌ Error fetching stats:', error);
      const errorMsg = error.response?.data?.message || 'Failed to load stats';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, color }) => (
    <div className={`bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 rounded-lg p-6 border-l-4 ${color}`}>
      <div className="flex items-center">
        <div className="flex-shrink-0">
          <Icon className="h-8 w-8 text-emerald-400" />
        </div>
        <div className="ml-5 w-0 flex-1">
          <dl>
            <dt className="text-sm font-medium text-slate-400 truncate">{title}</dt>
            <dd className="text-lg font-medium text-white">{value}</dd>
          </dl>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<DashboardHome />} />
      <Route path="/users" element={<AdminUsers />} />
      <Route path="/donations" element={<AdminDonations />} />
      <Route path="/requests" element={<AdminRequests />} />
      <Route path="/analytics" element={<AdminAnalytics />} />
    </Routes>
  );

  function DashboardHome() {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between bg-gradient-to-r from-slate-900 to-slate-800 border border-emerald-500/20 rounded-lg p-6 mb-6">
          <div>
            <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">Admin Dashboard</h1>
            <p className="text-slate-400 text-sm mt-2">System Control & Management</p>
          </div>
          <ChartBarIcon className="h-16 w-16 text-emerald-400/20" />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Users"
            value={stats.totalUsers}
            icon={UsersIcon}
            color="border-emerald-500"
          />
          <StatCard
            title="Total Donations"
            value={stats.totalDonations}
            icon={ClipboardDocumentListIcon}
            color="border-cyan-500"
          />
          <StatCard
            title="Total Requests"
            value={stats.totalRequests}
            icon={TruckIcon}
            color="border-blue-500"
          />
          <StatCard
            title="Pending Requests"
            value={stats.pendingRequests}
            icon={ClockIcon}
            color="border-orange-500"
          />
        </div>

        {/* Quick Actions */}
        <div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 rounded-lg p-6">
          <h2 className="text-lg font-medium text-white mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button className="flex items-center justify-center px-4 py-2 border border-emerald-500/30 rounded-md text-sm font-medium text-emerald-400 hover:bg-emerald-500/10 transition-colors">
              <UserGroupIcon className="h-5 w-5 mr-2" />
              Manage Users
            </button>
            <button className="flex items-center justify-center px-4 py-2 border border-cyan-500/30 rounded-md text-sm font-medium text-cyan-400 hover:bg-cyan-500/10 transition-colors">
              <ClipboardDocumentListIcon className="h-5 w-5 mr-2" />
              Review Donations
            </button>
            <button className="flex items-center justify-center px-4 py-2 border border-blue-500/30 rounded-md text-sm font-medium text-blue-400 hover:bg-blue-500/10 transition-colors">
              <ChartBarIcon className="h-5 w-5 mr-2" />
            View Analytics
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-700/50">
          <h2 className="text-lg font-medium text-white">Recent Activity</h2>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <CheckCircleIcon className="h-5 w-5 text-emerald-500" />
              <div className="flex-1">
                <p className="text-sm text-white">New donation request approved</p>
                <p className="text-xs text-slate-400">2 minutes ago</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <UserGroupIcon className="h-5 w-5 text-blue-500" />
              <div className="flex-1">
                <p className="text-sm text-white">New user registered</p>
                <p className="text-xs text-slate-400">5 minutes ago</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <XCircleIcon className="h-5 w-5 text-red-500" />
              <div className="flex-1">
                <p className="text-sm text-white">Donation request rejected</p>
                <p className="text-xs text-slate-400">10 minutes ago</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    );
  }
};

export default AdminDashboard;