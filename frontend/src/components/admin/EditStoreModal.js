import React, { useState, useEffect } from 'react';
import { X, Building, Search } from 'lucide-react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import toast from 'react-hot-toast';

const EditStoreModal = ({ isOpen, onClose, store, onStoreUpdated }) => {
  const [loading, setLoading] = useState(false);
  const [storeOwners, setStoreOwners] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredOwners, setFilteredOwners] = useState([]);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch
  } = useForm({
    defaultValues: {
      name: store?.name || '',
      email: store?.email || '',
      address: store?.address || '',
      owner_id: store?.owner_id || '',
      description: store?.description || ''
    }
  });

  // Reset form when store changes
  React.useEffect(() => {
    if (store) {
      reset({
        name: store.name,
        email: store.email,
        address: store.address,
        owner_id: store.owner_id || '',
        description: store.description || ''
      });
    }
  }, [store, reset]);

  useEffect(() => {
    if (isOpen) {
      fetchStoreOwners();
    }
  }, [isOpen]);

  useEffect(() => {
    if (searchTerm) {
      const filtered = storeOwners.filter(owner =>
        owner.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        owner.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredOwners(filtered);
    } else {
      setFilteredOwners(storeOwners);
    }
  }, [searchTerm, storeOwners]);

  const fetchStoreOwners = async () => {
    try {
      const response = await axios.get('/api/admin/users?role=store_owner');
      setStoreOwners(response.data.users);
      setFilteredOwners(response.data.users);
    } catch (error) {
      console.error('Failed to fetch store owners:', error);
      toast.error('Failed to load store owners');
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const response = await axios.put(`/api/admin/stores/${store.id}`, data);
      toast.success('Store updated successfully!');
      onStoreUpdated(response.data.store);
      onClose();
    } catch (error) {
      console.error('Failed to update store:', error);
      toast.error(error.response?.data?.message || 'Failed to update store');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !store) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center space-x-2">
            <Building className="h-5 w-5 text-primary-600" />
            <span>Edit Store</span>
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          {/* Store Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Store Name *
            </label>
            <input
              type="text"
              {...register('name', {
                required: 'Store name is required',
                minLength: {
                  value: 3,
                  message: 'Store name must be at least 3 characters'
                },
                maxLength: {
                  value: 100,
                  message: 'Store name must not exceed 100 characters'
                }
              })}
              className="input-field"
              placeholder="Enter store name"
            />
            {errors.name && (
              <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>
            )}
          </div>

          {/* Store Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Store Email *
            </label>
            <input
              type="email"
              {...register('email', {
                required: 'Store email is required',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Invalid email address'
                }
              })}
              className="input-field"
              placeholder="Enter store email address"
            />
            {errors.email && (
              <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
            )}
          </div>

          {/* Store Address */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Store Address *
            </label>
            <textarea
              {...register('address', {
                required: 'Store address is required',
                maxLength: {
                  value: 400,
                  message: 'Address must not exceed 400 characters'
                }
              })}
              rows={3}
              className="input-field"
              placeholder="Enter store address (max 400 characters)"
            />
            {errors.address && (
              <p className="text-red-500 text-sm mt-1">{errors.address.message}</p>
            )}
          </div>

          {/* Store Owner */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Store Owner *
            </label>
            
            {/* Search for store owners */}
            <div className="relative mb-2">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search store owners..."
                className="input-field pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Store owners list */}
            <div className="max-h-32 overflow-y-auto border border-gray-200 rounded-md">
              {filteredOwners.length > 0 ? (
                filteredOwners.map((owner) => (
                  <label
                    key={owner.id}
                    className="flex items-center space-x-3 p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                  >
                    <input
                      type="radio"
                      value={owner.id}
                      {...register('owner_id', {
                        required: 'Please select a store owner'
                      })}
                      className="text-primary-600 focus:ring-primary-500"
                    />
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900">{owner.name}</div>
                      <div className="text-xs text-gray-500">{owner.email}</div>
                    </div>
                  </label>
                ))
              ) : (
                <div className="p-3 text-sm text-gray-500 text-center">
                  {searchTerm ? 'No store owners found' : 'No store owners available'}
                </div>
              )}
            </div>
            
            {errors.owner_id && (
              <p className="text-red-500 text-sm mt-1">{errors.owner_id.message}</p>
            )}
          </div>

          {/* Store Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Store Description
            </label>
            <textarea
              {...register('description')}
              rows={3}
              className="input-field"
              placeholder="Enter store description (optional)"
            />
          </div>

          {/* Current Store Info */}
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h4 className="text-sm font-medium text-blue-900 mb-2">Current Store Info</h4>
            <div className="text-xs text-blue-800 space-y-1">
              <p><strong>ID:</strong> {store.id}</p>
              <p><strong>Created:</strong> {new Date(store.created_at).toLocaleDateString()}</p>
              <p><strong>Current Owner:</strong> {store.owner_name || 'Unassigned'}</p>
              <p><strong>Current Rating:</strong> {store.average_rating || '0.00'} ({store.total_ratings || 0} ratings)</p>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 btn-secondary"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 btn-primary"
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Updating...</span>
                </div>
              ) : (
                'Update Store'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditStoreModal; 