import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  HomeIcon,
  UserGroupIcon,
  ClipboardDocumentListIcon,
  TruckIcon,
  ChartBarIcon,
  UserIcon,
  ArrowRightOnRectangleIcon
} from '@heroicons/react/24/outline';

const Sidebar = () => {
  const { user, logout, hasRole } = useAuth();
  const location = useLocation();

  const menuItems = [];

  if (hasRole('ADMIN')) {
    menuItems.push(
      { name: 'Dashboard', href: '/admin', icon: HomeIcon },
      { name: 'Users', href: '/admin/users', icon: UserGroupIcon },
      { name: 'Donations', href: '/admin/donations', icon: ClipboardDocumentListIcon },
      { name: 'Requests', href: '/admin/requests', icon: TruckIcon },
      { name: 'Analytics', href: '/admin/analytics', icon: ChartBarIcon }
    );
  } else if (hasRole('DONOR')) {
    menuItems.push(
      { name: 'Dashboard', href: '/donor', icon: HomeIcon },
      { name: 'My Donations', href: '/donor/donations', icon: ClipboardDocumentListIcon },
      { name: 'Requests', href: '/donor/requests', icon: TruckIcon }
    );
  } else if (hasRole('RECIPIENT')) {
    menuItems.push(
      { name: 'Dashboard', href: '/recipient', icon: HomeIcon },
      { name: 'Available Food', href: '/recipient/available', icon: ClipboardDocumentListIcon },
      { name: 'My Requests', href: '/recipient/requests', icon: TruckIcon }
    );
  } else if (hasRole('ANALYST')) {
    menuItems.push(
      { name: 'Dashboard', href: '/analyst', icon: HomeIcon },
      { name: 'Analytics', href: '/analyst/analytics', icon: ChartBarIcon },
      { name: 'Reports', href: '/analyst/reports', icon: ClipboardDocumentListIcon }
    );
  }

  return (
    <div className="bg-gradient-to-b from-slate-900 to-slate-800 shadow-2xl w-64 min-h-screen border-r border-emerald-500/20">
      <div className="p-6 border-b border-emerald-500/20">
        <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">FoodShare</h2>
        <div className="mt-4">
          <p className="text-sm text-slate-400">Welcome,</p>
          <p className="text-lg font-semibold text-white">{user?.name}</p>
          <p className="text-sm text-emerald-400 capitalize">{user?.role}</p>
        </div>
      </div>

      <nav className="mt-6">
        <ul>
          {menuItems.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <li key={item.name}>
                <Link
                  to={item.href}
                  className={`flex items-center px-6 py-3 mx-2 rounded-lg transition-all duration-300 ${
                    isActive 
                      ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-white shadow-lg' 
                      : 'text-slate-300 hover:bg-slate-700/50 hover:text-emerald-400'
                  }`}
                >
                  <item.icon className="w-5 h-5 mr-3" />
                  {item.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="absolute bottom-0 w-64 p-6 border-t border-emerald-500/20">
        <button
          onClick={logout}
          className="flex items-center w-full px-4 py-2 text-slate-300 hover:bg-red-500/20 hover:text-red-400 transition-all duration-300 rounded-lg"
        >
          <ArrowRightOnRectangleIcon className="w-5 h-5 mr-3" />
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;