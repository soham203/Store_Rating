import React from 'react';
import { X, Store, Mail, MapPin, User, Calendar, Star, Building } from 'lucide-react';

const ViewStoreModal = ({ isOpen, onClose, store }) => {
  if (!isOpen || !store) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center space-x-2">
            <Store className="h-5 w-5 text-primary-600" />
            <span>Store Details</span>
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Store Information */}
        <div className="p-6 space-y-6">
          {/* Basic Info */}
          <div className="text-center">
            <div className="h-20 w-20 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Building className="h-10 w-10 text-primary-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900">{store.name}</h3>
            <div className="flex items-center justify-center space-x-2 mt-2">
              <div className="flex items-center space-x-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.round(parseFloat(store.average_rating || 0)) 
                        ? 'text-yellow-400 fill-current' 
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm text-gray-600">
                {store.average_rating || '0.00'} ({store.total_ratings || 0} ratings)
              </span>
            </div>
          </div>

          {/* Contact Information */}
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900">Store Information</h4>
            
            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <Mail className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-900">Email</p>
                <p className="text-sm text-gray-600">{store.email}</p>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
              <MapPin className="h-5 w-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-gray-900">Address</p>
                <p className="text-sm text-gray-600">{store.address}</p>
              </div>
            </div>
          </div>

          {/* Owner Information */}
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900">Owner Information</h4>
            
            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <User className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-900">Owner</p>
                <p className="text-sm text-gray-600">
                  {store.owner_name || 'Unassigned'}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <Calendar className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-900">Created</p>
                <p className="text-sm text-gray-600">
                  {new Date(store.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
            </div>
          </div>

          {/* Performance Metrics */}
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900">Performance Metrics</h4>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-900">
                    {store.average_rating || '0.00'}
                  </p>
                  <p className="text-sm text-blue-700">Average Rating</p>
                </div>
              </div>
              
              <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-900">
                    {store.total_ratings || 0}
                  </p>
                  <p className="text-sm text-green-700">Total Ratings</p>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex space-x-3 pt-4 border-t border-gray-200">
            <button
              onClick={onClose}
              className="flex-1 btn-secondary"
            >
              Close
            </button>
            <button
              onClick={() => {
                onClose();
                // TODO: Open edit modal
              }}
              className="flex-1 btn-primary"
            >
              Edit Store
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewStoreModal; 