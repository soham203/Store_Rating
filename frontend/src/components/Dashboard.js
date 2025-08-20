import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Store, 
  Star, 
  User, 
  Settings, 
  TrendingUp,
  MapPin,
  Mail,
  Calendar
} from 'lucide-react';

const Dashboard = () => {
  const { user, isAdmin, isStoreOwner, isNormalUser } = useAuth();

  const getRoleDisplayName = (role) => {
    switch (role) {
      case 'system_admin':
        return 'System Administrator';
      case 'store_owner':
        return 'Store Owner';
      case 'normal_user':
        return 'Normal User';
      default:
        return role;
    }
  };

  const getWelcomeMessage = () => {
    switch (user?.role) {
      case 'system_admin':
        return 'Welcome to the admin dashboard. You have full control over the system.';
      case 'store_owner':
        return 'Welcome to your store management dashboard. Monitor your stores and ratings.';
      case 'normal_user':
        return 'Welcome to Store Rating! Rate stores and discover new places.';
      default:
        return 'Welcome to Store Rating!';
    }
  };

  const getQuickActions = () => {
    const actions = [];

    if (isAdmin) {
      actions.push(
        { title: 'Admin Panel', description: 'Manage users, stores, and system settings', link: '/admin', icon: Settings, color: 'bg-red-500' },
        { title: 'View All Stores', description: 'Browse and manage all registered stores', link: '/stores', icon: Store, color: 'bg-blue-500' }
      );
    }

    if (isStoreOwner) {
      actions.push(
        { title: 'My Stores', description: 'Manage your stores and view ratings', link: '/store-owner', icon: Store, color: 'bg-green-500' },
        { title: 'Browse Stores', description: 'View all stores and their ratings', link: '/stores', icon: Store, color: 'bg-blue-500' }
      );
    }

    if (isNormalUser) {
      actions.push(
        { title: 'Browse Stores', description: 'Discover and rate stores', link: '/stores', icon: Store, color: 'bg-blue-500' },
        { title: 'My Ratings', description: 'View and manage your submitted ratings', link: '/profile', icon: Star, color: 'bg-yellow-500' }
      );
    }

    actions.push(
      { title: 'Profile Settings', description: 'Update your profile information', link: '/profile', icon: User, color: 'bg-purple-500' }
    );

    return actions;
  };

  const getStatsCards = () => {
    const stats = [];

    if (isAdmin) {
      stats.push(
        { title: 'Total Users', value: 'Manage all users', icon: User, color: 'bg-blue-500', link: '/admin' },
        { title: 'Total Stores', value: 'Manage all stores', icon: Store, color: 'bg-green-500', link: '/admin' },
        { title: 'Total Ratings', value: 'View all ratings', icon: Star, color: 'bg-yellow-500', link: '/admin' }
      );
    }

    if (isStoreOwner) {
      stats.push(
        { title: 'My Stores', value: 'Manage your stores', icon: Store, color: 'bg-green-500', link: '/store-owner' },
        { title: 'Average Rating', value: 'Monitor performance', icon: Star, color: 'bg-yellow-500', link: '/store-owner' },
        { title: 'Total Reviews', value: 'Track feedback', icon: User, color: 'bg-blue-500', link: '/store-owner' }
      );
    }

    if (isNormalUser) {
      stats.push(
        { title: 'Stores Rated', value: 'Track your activity', icon: Star, color: 'bg-yellow-500', link: '/profile' },
        { title: 'Available Stores', value: 'Discover new places', icon: Store, color: 'bg-blue-500', link: '/stores' },
        { title: 'Profile Complete', value: 'Keep updated', icon: User, color: 'bg-green-500', link: '/profile' }
      );
    }

    return stats;
  };

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-4">
          <div className="h-16 w-16 bg-primary-100 rounded-full flex items-center justify-center">
            <User className="h-8 w-8 text-primary-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Welcome back, {user?.name}!
            </h1>
            <p className="text-gray-600 mt-1">
              {getWelcomeMessage()}
            </p>
            <div className="flex items-center space-x-2 mt-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                {getRoleDisplayName(user?.role)}
              </span>
              <span className="text-sm text-gray-500">
                Member since {new Date(user?.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {getStatsCards().map((stat, index) => (
          <Link
            key={index}
            to={stat.link}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200"
          >
            <div className="flex items-center">
              <div className={`p-3 rounded-lg ${stat.color}`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-lg font-semibold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {getQuickActions().map((action, index) => (
            <Link
              key={index}
              to={action.link}
              className="p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors duration-200"
            >
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg ${action.color}`}>
                  <action.icon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">{action.title}</h3>
                  <p className="text-sm text-gray-600">{action.description}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* User Information */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <User className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-500">Full Name</p>
                <p className="text-gray-900">{user?.name}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Mail className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-500">Email</p>
                <p className="text-gray-900">{user?.email}</p>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <MapPin className="h-5 w-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-gray-500">Address</p>
                <p className="text-gray-900">{user?.address}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Calendar className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-500">Member Since</p>
                <p className="text-gray-900">
                  {new Date(user?.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Getting Started Guide */}
      {isNormalUser && (
        <div className="bg-blue-50 rounded-lg border border-blue-200 p-6">
          <h2 className="text-lg font-semibold text-blue-900 mb-4">Getting Started</h2>
          <div className="space-y-3">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                1
              </div>
              <p className="text-blue-800">Browse stores to discover new places in your area</p>
            </div>
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                2
              </div>
              <p className="text-blue-800">Rate stores based on your experience (1-5 stars)</p>
            </div>
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                3
              </div>
              <p className="text-blue-800">Update your profile and manage your ratings</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard; 