import { useState } from 'react';

const ReviewModal = ({ booking, onClose, onSubmit }) => {
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [loading, setLoading] = useState(false);
    const [hoveredStar, setHoveredStar] = useState(0);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await onSubmit({
                bookingId: booking._id,
                rating,
                comment,
            });
            onClose();
        } catch (err) {
            alert(err.response?.data?.message || 'Review failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content review-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>⭐ Leave a Review</h3>
                    <button className="modal-close" onClick={onClose}>&times;</button>
                </div>

                <div className="review-guide-info">
                    <p>How was your experience with <strong>{booking.guideName}</strong>?</p>
                    <p className="review-location">📍 {booking.locationName}</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="star-rating-input">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <span
                                key={star}
                                className={`star-input ${star <= (hoveredStar || rating) ? 'filled' : ''}`}
                                onClick={() => setRating(star)}
                                onMouseEnter={() => setHoveredStar(star)}
                                onMouseLeave={() => setHoveredStar(0)}
                            >
                                ★
                            </span>
                        ))}
                        <span className="rating-text">{rating}/5</span>
                    </div>

                    <div className="form-group">
                        <label>Your Review</label>
                        <textarea
                            placeholder="Share your experience..."
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            rows={4}
                            required
                        />
                    </div>

                    <button type="submit" className="btn-submit-review" disabled={loading}>
                        {loading ? 'Submitting...' : '🚀 Submit Review'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ReviewModal;
