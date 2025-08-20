import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Store, 
  Star, 
  MapPin, 
  Mail, 
  Users, 
  Calendar,
  ArrowLeft,
  Heart,
  MessageCircle
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const StoreDetail = () => {
  const { id } = useParams();
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [userRating, setUserRating] = useState(null);

  useEffect(() => {
    fetchStoreDetails();
  }, [id]);

  const fetchStoreDetails = async () => {
    try {
      const response = await axios.get(`/api/stores/${id}`);
      setStore(response.data.store);
      setUserRating(response.data.store.user_rating);
      if (response.data.store.user_rating) {
        setRating(response.data.store.user_rating);
      }
    } catch (error) {
      console.error('Failed to fetch store details:', error);
      toast.error('Failed to load store details');
    } finally {
      setLoading(false);
    }
  };

  const handleRatingSubmit = async () => {
    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }

    setSubmitting(true);
    try {
      const response = await axios.post(`/api/ratings/${id}`, { rating });
      
      if (response.data.message.includes('updated')) {
        toast.success('Rating updated successfully!');
      } else {
        toast.success('Rating submitted successfully!');
      }
      
      setUserRating(rating);
      // Refresh store data to get updated average rating
      fetchStoreDetails();
    } catch (error) {
      console.error('Failed to submit rating:', error);
      toast.error('Failed to submit rating');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRatingChange = (newRating) => {
    setRating(newRating);
  };

  const handleRatingHover = (newRating) => {
    setHoveredRating(newRating);
  };

  const handleRatingLeave = () => {
    setHoveredRating(0);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Store Not Found</h1>
        <p className="text-gray-600 mb-8">The store you're looking for doesn't exist.</p>
        <Link to="/stores" className="btn-primary">
          Back to Stores
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Back Button */}
      <div>
        <Link
          to="/stores"
          className="inline-flex items-center space-x-2 text-gray-600 hover:text-primary-600 transition-colors duration-200"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Stores</span>
        </Link>
      </div>

      {/* Store Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Store Info */}
          <div className="lg:col-span-2">
            <div className="flex items-start space-x-4 mb-6">
              <div className="h-20 w-20 bg-primary-100 rounded-full flex items-center justify-center">
                <Store className="h-10 w-10 text-primary-600" />
              </div>
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{store.name}</h1>
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <div className="flex items-center space-x-1">
                    <MapPin className="h-4 w-4" />
                    <span>{store.address}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Mail className="h-4 w-4" />
                    <span>{store.email}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Rating Display */}
            <div className="flex items-center space-x-4 mb-6">
              <div className="flex items-center space-x-2">
                <div className="flex items-center space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-6 w-6 ${
                        i < Math.round(parseFloat(store.average_rating)) 
                          ? 'text-yellow-400 fill-current' 
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-2xl font-bold text-gray-900">
                  {store.average_rating}
                </span>
              </div>
              <span className="text-gray-600">
                ({store.total_ratings} rating{store.total_ratings !== 1 ? 's' : ''})
              </span>
            </div>

            {/* Store Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Users className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-600">
                    Owner: {store.owner_name || 'Unassigned'}
                  </span>
                </div>
                <div className="flex items-center space-x-3">
                  <Calendar className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-600">
                    Joined {new Date(store.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Rating Section */}
          <div className="lg:col-span-1">
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {userRating ? 'Update Your Rating' : 'Rate This Store'}
              </h3>
              
              {/* Star Rating */}
              <div className="flex items-center justify-center space-x-2 mb-6">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => handleRatingChange(star)}
                    onMouseEnter={() => handleRatingHover(star)}
                    onMouseLeave={handleRatingLeave}
                    className="focus:outline-none"
                  >
                    <Star
                      className={`h-8 w-8 transition-colors duration-200 ${
                        star <= (hoveredRating || rating)
                          ? 'text-yellow-400 fill-current'
                          : 'text-gray-300 hover:text-yellow-300'
                      }`}
                    />
                  </button>
                ))}
              </div>

              {/* Rating Text */}
              <div className="text-center mb-6">
                <p className="text-sm text-gray-600">
                  {rating === 0 && 'Click on a star to rate'}
                  {rating === 1 && 'Poor'}
                  {rating === 2 && 'Fair'}
                  {rating === 3 && 'Good'}
                  {rating === 4 && 'Very Good'}
                  {rating === 5 && 'Excellent'}
                </p>
              </div>

              {/* Submit Button */}
              <button
                onClick={handleRatingSubmit}
                disabled={rating === 0 || submitting}
                className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Submitting...</span>
                  </div>
                ) : (
                  <span>{userRating ? 'Update Rating' : 'Submit Rating'}</span>
                )}
              </button>

              {/* Current Rating Info */}
              {userRating && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-800 text-center">
                    Your current rating: <span className="font-medium">{userRating}/5</span>
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Store Description */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">About This Store</h2>
        <p className="text-gray-600">
          {store.description || 
            "This store is registered on our platform. Customers can rate and review their experiences here. " +
            "Visit the store to see what they offer and share your feedback with the community."
          }
        </p>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors duration-200 text-left">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-500 rounded-lg">
                <Heart className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Save Store</h3>
                <p className="text-sm text-gray-600">Add to your favorites</p>
              </div>
            </div>
          </button>

          <button className="p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors duration-200 text-left">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-500 rounded-lg">
                <MessageCircle className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Share</h3>
                <p className="text-sm text-gray-600">Tell others about this store</p>
              </div>
            </div>
          </button>

          <Link
            to="/stores"
            className="p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors duration-200 text-left"
          >
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-500 rounded-lg">
                <Store className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Browse More</h3>
                <p className="text-sm text-gray-600">Discover other stores</p>
              </div>
            </div>
          </Link>
        </div>
      </div>

      {/* Rating Guidelines */}
      <div className="bg-blue-50 rounded-lg border border-blue-200 p-6">
        <h2 className="text-lg font-semibold text-blue-900 mb-4">Rating Guidelines</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800">
          <div>
            <p><strong>5 Stars:</strong> Excellent experience, highly recommended</p>
            <p><strong>4 Stars:</strong> Very good experience, would recommend</p>
            <p><strong>3 Stars:</strong> Good experience, meets expectations</p>
          </div>
          <div>
            <p><strong>2 Stars:</strong> Fair experience, some issues</p>
            <p><strong>1 Star:</strong> Poor experience, not recommended</p>
            <p><strong>Note:</strong> Rate based on your personal experience</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoreDetail; 