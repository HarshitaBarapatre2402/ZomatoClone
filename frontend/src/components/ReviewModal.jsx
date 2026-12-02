import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, X, Send } from 'lucide-react';
import API from '../api';

const ReviewModal = ({ isOpen, onClose, restaurantId, restaurantName }) => {
    const [rating, setRating] = useState(0);
    const [hover, setHover] = useState(0);
    const [comment, setComment] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async () => {
        // 1. Validation: Star rating must be selected
        if (rating === 0) return alert("Please select a star rating!");
        
        // 2. Data Check: Ensure user email exists for the "Verified Buyer" check
        const userEmail = localStorage.getItem("user_email");
        const userName = localStorage.getItem("userName") || "Customer";

        if (!userEmail) {
            return alert("You must be logged in to leave a review.");
        }
        
        setIsSubmitting(true);
        try {
            // Day 27 FIX: The restaurantId and userEmail are critical for the Feign check
            await API.post(`/reviews/${restaurantId}`, {
                rating,
                comment,
                userEmail: userEmail.toLowerCase().trim(), 
                userName: userName
            });
            
            alert("Review submitted successfully!");
            onClose();
        } catch (err) {
            console.error("Submission Error:", err);
            
            // Handle the 403 Forbidden error (Not a verified buyer)
            if (err.response?.status === 403) {
                alert("Verified Purchase Required: You haven't ordered from this restaurant yet!");
            } else if (err.response?.status === 400) {
                alert("Request Error: Please ensure you are logged in correctly.");
            } else {
                alert("Failed to submit review. Please try again.");
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <motion.div 
                        initial={{ scale: 0.9, opacity: 0 }} 
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl relative"
                    >
                        <X onClick={onClose} className="absolute top-6 right-6 cursor-pointer text-gray-400 hover:text-black" />
                        
                        <h2 className="text-2xl font-bold mb-2 text-gray-800">Rate your experience</h2>
                        <p className="text-gray-500 text-sm mb-6">How was the food from <span className="font-bold text-red-500">{restaurantName}</span>?</p>

                        {/* Star Rating Logic */}
                        <div className="flex justify-center gap-2 mb-8">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                    key={star}
                                    size={40}
                                    className={`cursor-pointer transition-all ${
                                        star <= (hover || rating) ? "text-yellow-400 fill-yellow-400 scale-110" : "text-gray-300"
                                    }`}
                                    onMouseEnter={() => setHover(star)}
                                    onMouseLeave={() => setHover(0)}
                                    onClick={() => setRating(star)}
                                />
                            ))}
                        </div>

                        <textarea
                            className="w-full border-2 border-gray-100 rounded-2xl p-4 text-sm focus:border-red-400 focus:outline-none transition-all"
                            rows="4"
                            placeholder="Tell us about your meal..."
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                        />

                        <button
                            onClick={handleSubmit}
                            disabled={isSubmitting}
                            className={`w-full mt-6 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all ${
                                isSubmitting ? "bg-gray-200 text-gray-400" : "bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-100"
                            }`}
                        >
                            <Send size={18} />
                            {isSubmitting ? "Submitting..." : "Submit Review"}
                        </button>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default ReviewModal;