import React, { useState, useMemo, useEffect } from 'react';
import { Star, CheckCircle, Trash2, Edit2, AlertCircle, Filter, Check, X, AlertTriangle } from 'lucide-react';
import { Review, User, Order } from '../types';
import Modal from './Modal';

interface ReviewsProps {
  productId: string;
  reviews: Review[];
  currentUser: User | null;
  orders: Order[];
  onAddReview: (review: Review) => void;
  onUpdateReview: (review: Review) => void;
  onDeleteReview: (id: string) => void;
  onNavigate: (view: string) => void;
  onLoginRequested: () => void;
  autoOpenModal?: boolean;
  onAutoOpenHandled?: () => void;
}

const Reviews: React.FC<ReviewsProps> = ({ 
  productId, 
  reviews, 
  currentUser, 
  orders, 
  onAddReview, 
  onUpdateReview, 
  onDeleteReview,
  onNavigate,
  onLoginRequested,
  autoOpenModal,
  onAutoOpenHandled
}) => {
  // Write/Edit Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  
  // Delete Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [reviewToDelete, setReviewToDelete] = useState<string | null>(null);
  
  // UI State
  const [sortOption, setSortOption] = useState<'newest' | 'highest'>('newest');
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  const [formData, setFormData] = useState({
    rating: 0,
    title: '',
    text: ''
  });
  
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  // Auto-open modal logic
  useEffect(() => {
    if (autoOpenModal && currentUser) {
      handleOpenModal();
      if (onAutoOpenHandled) {
        onAutoOpenHandled();
      }
    }
  }, [autoOpenModal, currentUser]);

  // Notification Timer
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Calculate statistics
  const averageRating = reviews.length > 0 
    ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length 
    : 0;

  // Filter and sort reviews
  const sortedReviews = useMemo(() => {
    return [...reviews].sort((a, b) => {
      if (sortOption === 'newest') {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      } else {
        return b.rating - a.rating;
      }
    });
  }, [reviews, sortOption]);

  const handleOpenModal = (review?: Review) => {
    if (!currentUser) {
      onLoginRequested();
      return;
    }

    if (review) {
      setEditingReviewId(review.id);
      setFormData({
        rating: review.rating,
        title: review.title,
        text: review.text
      });
    } else {
      setEditingReviewId(null);
      setFormData({ rating: 0, title: '', text: '' });
    }
    setSubmitted(false);
    setError('');
    setIsModalOpen(true);
  };

  const isFormValid = formData.rating > 0 && formData.title.trim().length > 0 && formData.text.trim().length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) {
      setError('Please provide a rating, title, and review text.');
      return;
    }

    if (!currentUser) return;

    setSubmitted(true);
    
    setTimeout(() => {
      if (editingReviewId) {
        const updatedReview = reviews.find(r => r.id === editingReviewId);
        if (updatedReview) {
          onUpdateReview({
            ...updatedReview,
            ...formData,
            rating: formData.rating || 5,
            date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
          });
        }
      } else {
        const newReview: Review = {
          id: `r-${Date.now()}`,
          productId,
          userId: currentUser.id,
          author: currentUser.name,
          rating: formData.rating || 5,
          title: formData.title,
          text: formData.text,
          date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
        };
        onAddReview(newReview);
      }

      setTimeout(() => {
        setIsModalOpen(false);
        setSubmitted(false);
        setEditingReviewId(null);
      }, 1500);
    }, 800);
  };

  const handleDeleteRequest = (reviewId: string) => {
    // Verify permissions logic
    const review = reviews.find(r => r.id === reviewId);
    if (!review) return;

    if (!currentUser) {
      setNotification({ message: "You must be logged in.", type: 'error' });
      return;
    }

    const isAuthor = currentUser.id === review.userId;
    const isAdmin = currentUser.role === 'admin';

    if (!isAuthor && !isAdmin) {
      setNotification({ message: "You don't have permission to delete this review.", type: 'error' });
      return;
    }

    setReviewToDelete(reviewId);
    setIsDeleteModalOpen(true);
  };

  const handleDeleteConfirm = () => {
    const idToDelete = reviewToDelete;
    if (idToDelete) {
      setIsDeleteModalOpen(false);
      
      // Trigger fade out animation
      setDeletingIds(prev => new Set(prev).add(idToDelete));

      // Wait for animation to finish before removing data
      setTimeout(() => {
        try {
          onDeleteReview(idToDelete);
          setNotification({ message: 'Your review has been deleted.', type: 'success' });
        } catch (err) {
          setNotification({ message: 'Couldn’t delete your review. Please try again.', type: 'error' });
          // Revert visual deletion state if failed
           setDeletingIds(prev => {
            const next = new Set(prev);
            next.delete(idToDelete);
            return next;
          });
        }
        
        // Cleanup ID set
        setDeletingIds(prev => {
          const next = new Set(prev);
          next.delete(idToDelete);
          return next;
        });
        setReviewToDelete(null);
      }, 400); // 400ms matches Tailwind fade-out duration
    }
  };

  const isVerifiedBuyer = (userId: string) => {
    return orders.some(order => 
      order.userId === userId && 
      order.status !== 'Processing' && 
      order.itemsList.some(item => item.productId === productId)
    );
  };

  return (
    <section id="reviews-section" className="bg-stone-100 dark:bg-stone-900 py-16 md:py-24 transition-colors duration-300 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Global Notification Toast */}
        {notification && (
          <div className={`fixed bottom-8 left-1/2 transform -translate-x-1/2 z-50 flex items-center px-6 py-3 rounded-full shadow-lg animate-in fade-in slide-in-from-bottom-4 ${notification.type === 'success' ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900' : 'bg-red-500 text-white'}`}>
             {notification.type === 'success' ? <Check size={18} className="mr-2" /> : <AlertTriangle size={18} className="mr-2" />}
             <span className="font-medium text-sm">{notification.message}</span>
          </div>
        )}

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-start justify-between mb-12 gap-8">
          <div className="mb-8 md:mb-0">
            <h2 className="text-3xl font-serif font-bold text-stone-900 dark:text-white mb-2">Customer Reviews</h2>
            <div className="flex items-center space-x-3 mb-4">
              <div className="flex text-amber-500">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star 
                    key={star} 
                    size={24} 
                    fill={star <= Math.round(averageRating) ? "currentColor" : "none"} 
                    className={star <= Math.round(averageRating) ? "text-amber-500" : "text-stone-300 dark:text-stone-700"}
                  />
                ))}
              </div>
              <span className="text-xl font-bold text-stone-900 dark:text-white">{averageRating.toFixed(1)}</span>
              <span className="text-stone-600 dark:text-stone-400 font-medium">({reviews.length} reviews)</span>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <Filter size={16} className="text-stone-500" />
              <select 
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value as 'newest' | 'highest')}
                className="bg-transparent border-none focus:ring-0 text-stone-700 dark:text-stone-300 font-medium cursor-pointer"
              >
                <option value="newest">Newest First</option>
                <option value="highest">Highest Rated</option>
              </select>
            </div>
          </div>
          
          <button 
            onClick={() => handleOpenModal()}
            className="px-8 py-3 border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-white font-bold hover:border-stone-900 dark:hover:border-stone-500 hover:bg-stone-50 dark:hover:bg-stone-700 transition-colors rounded-full uppercase text-sm tracking-wider shadow-sm"
          >
            Write a Review
          </button>
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {sortedReviews.map((review) => {
            const isAuthor = currentUser?.id === review.userId;
            const isAdmin = currentUser?.role === 'admin';
            const verified = isVerifiedBuyer(review.userId);
            const isDeleting = deletingIds.has(review.id);

            return (
              <div 
                key={review.id} 
                className={`bg-white dark:bg-stone-800 p-8 shadow-sm border border-stone-200/60 dark:border-stone-700 rounded-2xl hover:shadow-md transition-all duration-300 flex flex-col h-full relative group ${isDeleting ? 'opacity-0 scale-95 pointer-events-none' : 'opacity-100 scale-100'}`}
              >
                {/* Review Header */}
                <div className="flex justify-between items-start mb-4">
                  <div className="flex text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star 
                        key={i} 
                        size={16} 
                        fill={i < review.rating ? "currentColor" : "none"}
                        className={i < review.rating ? "" : "text-stone-200 dark:text-stone-700"}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-stone-400">{review.date}</span>
                </div>

                <h3 className="text-lg font-bold text-stone-900 dark:text-white mb-2 line-clamp-2">{review.title}</h3>
                <p className="text-stone-600 dark:text-stone-300 text-sm leading-relaxed mb-6 flex-grow">{review.text}</p>
                
                {/* Author Info */}
                <div className="flex items-center justify-between mt-auto">
                  <div className="flex items-center">
                    <div className="w-10 h-10 rounded-full bg-stone-100 dark:bg-stone-700 flex items-center justify-center text-sm font-bold text-stone-600 dark:text-stone-300 mr-3 border border-stone-200 dark:border-stone-600">
                      {review.author.charAt(0)}
                    </div>
                    <div>
                      <span className="text-sm font-bold text-stone-900 dark:text-white block">{review.author}</span>
                      {verified && (
                        <span className="text-[10px] font-bold text-green-600 dark:text-green-400 flex items-center mt-0.5">
                          <CheckCircle size={10} className="mr-1" /> Verified Buyer
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Edit/Delete Actions */}
                {(isAuthor || isAdmin) && (
                  <div className="absolute top-4 right-4 flex space-x-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                    {isAuthor && (
                      <button 
                        onClick={() => handleOpenModal(review)}
                        className="p-1.5 text-stone-400 hover:text-stone-900 dark:hover:text-white bg-white dark:bg-stone-900 rounded-full shadow-sm hover:shadow-md transition-all"
                        title="Edit Review"
                      >
                        <Edit2 size={14} />
                      </button>
                    )}
                    <button 
                      onClick={() => handleDeleteRequest(review.id)}
                      className="p-1.5 text-stone-400 hover:text-red-500 bg-white dark:bg-stone-900 rounded-full shadow-sm hover:shadow-md transition-all"
                      title="Delete Review"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
          
          {reviews.length === 0 && (
            <div className="col-span-full py-12 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 bg-stone-200 dark:bg-stone-800 rounded-full flex items-center justify-center text-stone-400 mb-4">
                <Star size={32} />
              </div>
              <h3 className="text-xl font-serif font-bold text-stone-900 dark:text-white mb-2">No reviews yet</h3>
              <p className="text-stone-500 dark:text-stone-400 mb-6">Be the first to share your thoughts on this product.</p>
              <button 
                onClick={() => handleOpenModal()}
                className="text-terracotta font-bold hover:underline"
              >
                Write a Review
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Review Write/Edit Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingReviewId ? "Edit Review" : "Write a Review"}
        animationType="scale"
      >
        {!submitted ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-stone-700 dark:text-stone-300 mb-2">Rating <span className="text-red-500">*</span></label>
              <div className="flex space-x-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setFormData({...formData, rating: star})}
                    className="focus:outline-none transition-transform active:scale-90"
                  >
                    <Star 
                      size={32} 
                      fill={star <= formData.rating ? "#f59e0b" : "none"} 
                      className={star <= formData.rating ? "text-amber-500" : "text-stone-300 dark:text-stone-600 hover:text-amber-400"}
                    />
                  </button>
                ))}
              </div>
              <div className="text-xs text-stone-500 mt-1 font-medium h-4">
                {formData.rating === 1 && "Poor"}
                {formData.rating === 2 && "Fair"}
                {formData.rating === 3 && "Average"}
                {formData.rating === 4 && "Good"}
                {formData.rating === 5 && "Excellent"}
                {!formData.rating && <span className="text-red-400">Please select a rating</span>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-stone-700 dark:text-stone-300 mb-2">Review Title <span className="text-red-500">*</span></label>
              <input 
                type="text" 
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                className={`w-full px-4 py-3 bg-stone-50 dark:bg-stone-800 border rounded-xl focus:outline-none focus:ring-2 dark:text-white transition-all ${!formData.title.trim() && error ? 'border-red-300 focus:border-red-500 focus:ring-red-200' : 'border-stone-200 dark:border-stone-700 focus:ring-terracotta/20 focus:border-terracotta'}`}
                placeholder="Summarize your experience (e.g. 'Great fit!')"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-stone-700 dark:text-stone-300 mb-2">Review <span className="text-red-500">*</span></label>
              <textarea 
                rows={4}
                value={formData.text}
                onChange={(e) => setFormData({...formData, text: e.target.value})}
                className={`w-full px-4 py-3 bg-stone-50 dark:bg-stone-800 border rounded-xl focus:outline-none focus:ring-2 dark:text-white resize-none transition-all ${!formData.text.trim() && error ? 'border-red-300 focus:border-red-500 focus:ring-red-200' : 'border-stone-200 dark:border-stone-700 focus:ring-terracotta/20 focus:border-terracotta'}`}
                placeholder="What did you like or dislike? How was the fit?"
              />
            </div>

            {error && (
              <div className="flex items-center text-red-500 text-sm bg-red-50 dark:bg-red-900/20 p-3 rounded-lg animate-in fade-in">
                <AlertCircle size={16} className="mr-2" /> {error}
              </div>
            )}

            <div className="flex justify-end pt-4">
              <button 
                type="submit"
                disabled={!isFormValid}
                className="w-full sm:w-auto bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 px-8 py-3 rounded-xl font-bold uppercase tracking-wider hover:bg-terracotta dark:hover:bg-stone-300 transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-stone-900 dark:disabled:hover:bg-stone-100"
              >
                {editingReviewId ? 'Update Review' : 'Submit Review'}
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center animate-in fade-in zoom-in">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center text-green-600 dark:text-green-400 mb-6">
              <Check size={32} />
            </div>
            <h3 className="text-2xl font-serif font-bold text-stone-900 dark:text-white mb-2">Thank You!</h3>
            <p className="text-stone-500 dark:text-stone-400">Your review has been {editingReviewId ? 'updated' : 'submitted'} successfully.</p>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Review"
        maxWidth="max-w-md"
        animationType="scale"
      >
        <div className="text-center py-4">
          <div className="w-16 h-16 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center text-red-500 mx-auto mb-6">
            <Trash2 size={32} />
          </div>
          <h3 className="text-xl font-bold text-stone-900 dark:text-white mb-2">Are you sure?</h3>
          <p className="text-stone-500 dark:text-stone-400 mb-8 px-4">
            Do you really want to delete this review? This process cannot be undone.
          </p>
          <div className="flex space-x-4 justify-center">
            <button
              onClick={() => setIsDeleteModalOpen(false)}
              className="px-6 py-3 border border-stone-200 dark:border-stone-700 rounded-xl font-bold text-stone-600 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleDeleteConfirm}
              className="px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold shadow-lg transition-colors"
            >
              Delete Review
            </button>
          </div>
        </div>
      </Modal>

    </section>
  );
};

export default Reviews;