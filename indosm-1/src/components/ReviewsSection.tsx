import React, { useState, useEffect } from 'react';
import { Star, MessageSquare, AlertCircle, CheckCircle, Trash2, Camera, X, RefreshCw } from 'lucide-react';
import { Review, User } from '../types';
import { api } from '../services/api';
import { uploadToCloudinary } from '../services/cloudinary';

interface ReviewsSectionProps {
  productId: string;
  theme: 'dark' | 'light';
  user: User | null;
  hasPurchased: boolean;
}

export default function ReviewsSection({
  productId,
  theme,
  user,
  hasPurchased
}: ReviewsSectionProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  
  // Image attachments
  const [images, setImages] = useState<string[]>([]); // Array of Cloudinary secure_urls
  const [isUploading, setIsUploading] = useState(false);
  const [activeImagePreview, setActiveImagePreview] = useState<string | null>(null);

  const fetchReviews = async () => {
    try {
      const list = await api.getReviews(productId);
      setReviews(list);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const remainingSlots = 3 - images.length;
    const filesToProcess = Array.from(files).slice(0, remainingSlots) as File[];

    if (filesToProcess.length === 0) return;

    setIsUploading(true);
    setMessage(null);

    for (const file of filesToProcess) {
      try {
        const url = await uploadToCloudinary(file);
        setImages(prev => [...prev, url]);
      } catch (err: any) {
        console.error(err);
        setMessage({
          text: `Failed to upload image: ${err.message || err}`,
          type: 'error'
        });
      }
    }
    setIsUploading(false);
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewText.trim()) return;

    setSubmitting(true);
    setMessage(null);
    try {
      await api.submitReview(
        productId,
        rating,
        reviewText.trim(),
        reviewTitle.trim() || undefined,
        images.length > 0 ? images : undefined
      );
      setReviewText('');
      setReviewTitle('');
      setImages([]);
      setRating(5);
      setMessage({ 
        text: 'Review submitted for administrative verification! Your review will be live shortly.', 
        type: 'success' 
      });
      fetchReviews();
    } catch (err: any) {
      setMessage({ text: err.message || 'Failed to submit review.', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const averageRating = reviews.length > 0
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : '5.0';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-gray-800/15 dark:border-gray-800 pb-4">
        <div>
          <h3 className={`text-lg font-display font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Student Reviews ({reviews.length})
          </h3>
          <p className="text-xs text-gray-500 mt-1">Real ratings from enrolled students</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={`w-4 h-4 ${
                  s <= Math.round(Number(averageRating)) ? 'text-amber-500 fill-amber-500' : 'text-gray-600'
                }`}
              />
            ))}
          </div>
          <span className={`text-sm font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            {averageRating} out of 5
          </span>
        </div>
      </div>

      {/* Review list */}
      <div className="space-y-4">
        {loading ? (
          <div className="py-4 text-center">
            <span className="w-5 h-5 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin inline-block" />
          </div>
        ) : reviews.length === 0 ? (
          <div className={`p-6 rounded-xl border text-center ${
            theme === 'dark' ? 'bg-gray-900/40 border-gray-800' : 'bg-gray-50 border-gray-100'
          }`}>
            <MessageSquare className="w-8 h-8 mx-auto text-gray-600 mb-2 stroke-[1.5]" />
            <p className="text-xs text-gray-500">No approved reviews yet. If you recently bought this, be the first to leave feedback!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {reviews.map((r) => (
              <div
                key={r.id}
                className={`p-4 rounded-xl border space-y-2.5 transition-all ${
                  theme === 'dark'
                    ? 'bg-gray-900/30 border-gray-800/60 hover:border-gray-700/60'
                    : 'bg-white border-gray-100 hover:shadow-md'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h5 className={`text-xs font-semibold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                        {r.userName}
                      </h5>
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-medium bg-blue-500/10 text-blue-500 border border-blue-500/10">
                        Verified Purchase
                      </span>
                    </div>
                    <span className="text-[10px] text-gray-500">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= r.rating ? 'text-amber-500 fill-amber-500' : 'text-gray-300 dark:text-gray-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                
                {r.title && (
                  <h6 className={`text-xs font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    {r.title}
                  </h6>
                )}

                <p className={`text-xs leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  {r.reviewText}
                </p>

                {/* Review Images */}
                {r.images && r.images.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {r.images.map((img, idx) => (
                      <img
                        key={idx}
                        src={img}
                        alt={`Attachment ${idx + 1}`}
                        onClick={() => setActiveImagePreview(img)}
                        className="w-14 h-14 object-cover rounded-lg border border-gray-800/15 dark:border-gray-800 cursor-zoom-in hover:opacity-85 transition-opacity"
                        referrerPolicy="no-referrer"
                      />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox for review image attachments */}
      {activeImagePreview && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
          <button
            onClick={() => setActiveImagePreview(null)}
            className="absolute top-4 right-4 p-2 bg-gray-900/60 text-white hover:bg-gray-800 rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={activeImagePreview}
            alt="Enlarged review attachment"
            className="max-w-full max-h-[85vh] object-contain rounded-xl"
            referrerPolicy="no-referrer"
          />
        </div>
      )}

      {/* Review compose form */}
      {user && hasPurchased && (
        <form onSubmit={handleSubmitReview} className={`p-5 rounded-2xl border space-y-4 ${
          theme === 'dark' ? 'bg-gray-900/50 border-gray-800/80' : 'bg-gray-50 border-gray-200'
        }`}>
          <div>
            <h4 className={`text-sm font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'} mb-1`}>
              Share Your Verified Feedback
            </h4>
            <p className="text-[11px] text-gray-500">Only verified buyers can leave reviews. Submit ratings to support Prof. Amrit and other students.</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 sm:items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className={`text-xs font-mono font-bold uppercase tracking-wider ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Your Rating:
              </span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-0.5 rounded transition-all focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= rating ? 'text-amber-500 fill-amber-500' : 'text-gray-400 dark:text-gray-600 hover:text-amber-400'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Attach Photos input */}
            <div className="flex items-center gap-2">
              <label className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-800/10 dark:border-gray-800 bg-gray-950 text-[11px] font-medium text-gray-300 transition-all select-none ${
                isUploading || images.length >= 3 ? 'opacity-55 cursor-not-allowed' : 'hover:bg-gray-900 cursor-pointer'
              }`}>
                {isUploading ? (
                  <RefreshCw className="w-3.5 h-3.5 text-blue-500 animate-spin" />
                ) : (
                  <Camera className="w-3.5 h-3.5 text-blue-500" />
                )}
                <span>{isUploading ? 'Uploading to Cloudinary...' : `Attach Photos (${images.length}/3)`}</span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  disabled={isUploading || images.length >= 3}
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Image attachments thumbnail list */}
          {images.length > 0 && (
            <div className="flex gap-2">
              {images.map((base64, index) => (
                <div key={index} className="relative w-12 h-12">
                  <img
                    src={base64}
                    alt="Preview attachment"
                    className="w-full h-full object-cover rounded-lg border border-gray-800"
                    referrerPolicy="no-referrer"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute -top-1.5 -right-1.5 p-0.5 bg-red-600 hover:bg-red-500 text-white rounded-full transition-all scale-90"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-3">
            <input
              type="text"
              placeholder="Review Title (e.g., Outstanding explanation!, Highly recommended...)"
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              className={`w-full px-4 py-2 rounded-xl text-xs border outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                theme === 'dark'
                  ? 'bg-gray-950 border-gray-800 text-white placeholder-gray-500'
                  : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400'
              }`}
            />

            <textarea
              required
              rows={3}
              placeholder="What did you learn? How was the content pace and schematic diagrams? Share constructive insights..."
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              className={`w-full px-4 py-2.5 rounded-xl text-xs border outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                theme === 'dark'
                  ? 'bg-gray-950 border-gray-800 text-white placeholder-gray-500'
                  : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400'
              }`}
            />
          </div>

          {message && (
            <div className={`p-3 rounded-lg text-xs flex items-center gap-2 border ${
              message.type === 'success'
                ? theme === 'dark' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-blue-50 text-blue-700'
                : 'bg-red-50 text-red-700 border-red-100'
            }`}>
              {message.type === 'success' ? <CheckCircle className="w-4 h-4 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
              <span>{message.text}</span>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting || !reviewText.trim()}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white font-medium text-xs rounded-xl shadow-md shadow-blue-600/10 transition-all active:scale-[0.98]"
            >
              {submitting ? 'Submitting...' : 'Post Review'}
            </button>
          </div>
        </form>
      )}

      {user && !hasPurchased && (
        <div className={`p-4 rounded-xl border text-xs flex items-center gap-2 ${
          theme === 'dark' ? 'bg-gray-900/40 border-gray-800 text-gray-400' : 'bg-gray-50 border-gray-100 text-gray-500'
        }`}>
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-blue-500" />
          <span>You must purchase this educational product before submitting a review.</span>
        </div>
      )}
    </div>
  );
}
