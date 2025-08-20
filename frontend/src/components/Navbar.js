import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Home, 
  Store, 
  User, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  Shield,
  Building2
} from 'lucide-react';

const Navbar = () => {
  const { user, logout, isAdmin, isStoreOwner } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setIsUserMenuOpen(false);
  };

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const toggleUserMenu = () => setIsUserMenuOpen(!isUserMenuOpen);

  if (!user) return null;

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Brand */}
          <Link to="/dashboard" className="flex items-center space-x-2">
            <Store className="h-8 w-8 text-primary-600" />
            <span className="text-xl font-bold text-gray-900">Store Rating</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link 
              to="/dashboard" 
              className="text-gray-700 hover:text-primary-600 transition-colors duration-200"
            >
              <Home className="h-5 w-5 inline mr-2" />
              Dashboard
            </Link>
            
            <Link 
              to="/stores" 
              className="text-gray-700 hover:text-primary-600 transition-colors duration-200"
            >
              <Store className="h-5 w-5 inline mr-2" />
              Stores
            </Link>

            {isAdmin && (
              <Link 
                to="/admin" 
                className="text-gray-700 hover:text-primary-600 transition-colors duration-200"
              >
                <Shield className="h-5 w-5 inline mr-2" />
                Admin
              </Link>
            )}

            {isStoreOwner && (
              <Link 
                to="/store-owner" 
                className="text-gray-700 hover:text-primary-600 transition-colors duration-200"
              >
                <Building2 className="h-5 w-5 inline mr-2" />
                My Stores
              </Link>
            )}
          </div>

          {/* User Menu */}
          <div className="hidden md:flex items-center space-x-4">
            <div className="relative">
              <button
                onClick={toggleUserMenu}
                className="flex items-center space-x-2 text-gray-700 hover:text-primary-600 transition-colors duration-200"
              >
                <User className="h-5 w-5" />
                <span>{user.name}</span>
                <span className="text-xs bg-primary-100 text-primary-800 px-2 py-1 rounded-full">
                  {user.role.replace('_', ' ')}
                </span>
              </button>

              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200">
                  <Link
                    to="/profile"
                    onClick={() => setIsUserMenuOpen(false)}
                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <Settings className="h-4 w-4 mr-2" />
                    Profile
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 text-left"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={toggleMenu}
              className="text-gray-700 hover:text-primary-600 transition-colors duration-200"
            >
              {isMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <div className="flex flex-col space-y-4">
              <Link
                to="/dashboard"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center text-gray-700 hover:text-primary-600 transition-colors duration-200"
              >
                <Home className="h-5 w-5 mr-2" />
                Dashboard
              </Link>
              
              <Link
                to="/stores"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center text-gray-700 hover:text-primary-600 transition-colors duration-200"
              >
                <Store className="h-5 w-5 mr-2" />
                Stores
              </Link>

              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center text-gray-700 hover:text-primary-600 transition-colors duration-200"
                >
                  <Shield className="h-5 w-5 mr-2" />
                  Admin
                </Link>
              )}

              {isStoreOwner && (
                <Link
                  to="/store-owner"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center text-gray-700 hover:text-primary-600 transition-colors duration-200"
                >
                  <Building2 className="h-5 w-5 mr-2" />
                  My Stores
                </Link>
              )}

              <div className="border-t border-gray-200 pt-4">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-medium text-gray-900">{user.name}</span>
                  <span className="text-xs bg-primary-100 text-primary-800 px-2 py-1 rounded-full">
                    {user.role.replace('_', ' ')}
                  </span>
                </div>
                
                <Link
                  to="/profile"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center text-gray-700 hover:text-primary-600 transition-colors duration-200 mb-2"
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Profile
                </Link>
                
                <button
                  onClick={handleLogout}
                  className="flex items-center text-gray-700 hover:text-primary-600 transition-colors duration-200"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar; 