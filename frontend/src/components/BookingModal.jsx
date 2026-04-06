import { useState } from 'react';

const BookingModal = ({ guidePost, user, onClose, onBook }) => {
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const calculateDays = () => {
        if (!startDate || !endDate) return 0;
        const diff = new Date(endDate) - new Date(startDate);
        return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!startDate || !endDate) return alert('Please select dates');
        if (new Date(endDate) < new Date(startDate)) return alert('End date must be after start date');

        setLoading(true);
        try {
            await onBook({
                guidePostId: guidePost._id,
                startDate,
                endDate,
                message,
            });
            onClose();
        } catch (err) {
            alert(err.response?.data?.message || 'Booking failed');
        } finally {
            setLoading(false);
        }
    };

    const days = calculateDays();
    const totalCost = days * (guidePost.cost || 0);

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content booking-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>📅 Book Guide</h3>
                    <button className="modal-close" onClick={onClose}>&times;</button>
                </div>

                <div className="booking-guide-info">
                    <h4>{guidePost.title}</h4>
                    <p>📍 {guidePost.locationName} • 💰 ₹{guidePost.cost} {guidePost.costUnit}</p>
                    <p>🧭 Guide: {guidePost.guideName}</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Start Date</label>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            min={new Date().toISOString().split('T')[0]}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>End Date</label>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            min={startDate || new Date().toISOString().split('T')[0]}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>Message to Guide (optional)</label>
                        <textarea
                            placeholder="Tell the guide about your preferences..."
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            rows={3}
                        />
                    </div>

                    {days > 0 && (
                        <div className="cost-summary">
                            <div className="cost-row">
                                <span>₹{guidePost.cost} × {days} day{days > 1 ? 's' : ''}</span>
                                <strong>₹{totalCost}</strong>
                            </div>
                        </div>
                    )}

                    <button type="submit" className="btn-book" disabled={loading}>
                        {loading ? 'Booking...' : '✅ Confirm Booking'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default BookingModal;
