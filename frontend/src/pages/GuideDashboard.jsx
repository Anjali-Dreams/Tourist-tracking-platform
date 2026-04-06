import { useEffect, useState, useContext } from 'react';
import AuthContext from '../context/AuthContext';
import Navbar from '../components/Navbar';
import GuidePostForm from '../components/GuidePostForm';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './GuideDashboard.css';

import { API_URL } from '../config';

const GuideDashboard = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('listings');
    const [posts, setPosts] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [showPostForm, setShowPostForm] = useState(false);
    const [editingPost, setEditingPost] = useState(null);

    useEffect(() => {
        if (!user) { navigate('/login'); return; }
        if (user.role !== 'guide') { navigate('/dashboard'); return; }
    }, [user, navigate]);

    useEffect(() => {
        if (!user) return;
        fetchMyPosts();
        fetchMyBookings();
        fetchMyReviews();
    }, [user]);

    const fetchMyPosts = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/guide/posts/mine`, {
                headers: { Authorization: `Bearer ${user.token}` },
            });
            setPosts(data);
        } catch (err) { console.error(err); }
    };

    const fetchMyBookings = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/bookings/guide`, {
                headers: { Authorization: `Bearer ${user.token}` },
            });
            setBookings(data);
        } catch (err) { console.error(err); }
    };

    const fetchMyReviews = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/reviews/guide/${user._id}`, {
                headers: { Authorization: `Bearer ${user.token}` },
            });
            setReviews(data);
        } catch (err) { console.error(err); }
    };

    const handleDeletePost = async (postId) => {
        if (!window.confirm('Delete this listing?')) return;
        try {
            await axios.delete(`${API_URL}/api/guide/posts/${postId}`, {
                headers: { Authorization: `Bearer ${user.token}` },
            });
            fetchMyPosts();
        } catch (err) { console.error(err); }
    };

    const handleBookingAction = async (bookingId, status) => {
        try {
            await axios.put(`${API_URL}/api/bookings/${bookingId}/status`,
                { status },
                { headers: { Authorization: `Bearer ${user.token}` } }
            );
            fetchMyBookings();
        } catch (err) { console.error(err); }
    };

    const handlePostCreated = () => {
        setShowPostForm(false);
        setEditingPost(null);
        fetchMyPosts();
    };

    const statusColor = {
        pending: '#f59e0b',
        confirmed: '#10b981',
        cancelled: '#ef4444',
        completed: '#6366f1',
    };

    const renderStars = (rating) => {
        return '★'.repeat(Math.round(rating)) + '☆'.repeat(5 - Math.round(rating));
    };

    if (!user) return null;

    return (
        <div className="guide-dashboard">
            <Navbar />
            <div className="guide-dashboard-content">
                {/* Profile Summary */}
                <div className="guide-profile-card">
                    <div className="guide-avatar">🧭</div>
                    <div className="guide-profile-info">
                        <h2>{user.username}</h2>
                        <p className="guide-email">{user.email}</p>
                        <div className="guide-stats">
                            <div className="stat-item">
                                <span className="stat-value">{posts.length}</span>
                                <span className="stat-label">Listings</span>
                            </div>
                            <div className="stat-item">
                                <span className="stat-value">{bookings.length}</span>
                                <span className="stat-label">Bookings</span>
                            </div>
                            <div className="stat-item">
                                <span className="stat-value">{reviews.length}</span>
                                <span className="stat-label">Reviews</span>
                            </div>
                            <div className="stat-item">
                                <span className="stat-value star-value">
                                    {user.guideProfile?.averageRating?.toFixed(1) || '0.0'} ★
                                </span>
                                <span className="stat-label">Rating</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="guide-tabs">
                    <button className={`guide-tab ${activeTab === 'listings' ? 'active' : ''}`} onClick={() => setActiveTab('listings')}>
                        📋 My Listings
                    </button>
                    <button className={`guide-tab ${activeTab === 'bookings' ? 'active' : ''}`} onClick={() => setActiveTab('bookings')}>
                        📅 Bookings <span className="tab-badge">{bookings.filter(b => b.status === 'pending').length}</span>
                    </button>
                    <button className={`guide-tab ${activeTab === 'reviews' ? 'active' : ''}`} onClick={() => setActiveTab('reviews')}>
                        ⭐ Reviews
                    </button>
                </div>

                {/* Tab Content */}
                <div className="guide-tab-content">
                    {/* Listings Tab */}
                    {activeTab === 'listings' && (
                        <div>
                            <button className="btn-create-post" onClick={() => { setEditingPost(null); setShowPostForm(true); }}>
                                ➕ Create New Listing
                            </button>
                            {showPostForm && (
                                <GuidePostForm
                                    user={user}
                                    editingPost={editingPost}
                                    onDone={handlePostCreated}
                                    onCancel={() => { setShowPostForm(false); setEditingPost(null); }}
                                />
                            )}
                            {posts.length === 0 && !showPostForm && (
                                <div className="empty-state">
                                    <p>🗺️ No listings yet. Create your first one!</p>
                                </div>
                            )}
                            <div className="posts-grid">
                                {posts.map(post => (
                                    <div key={post._id} className="post-card">
                                        <div className="post-card-header">
                                            <h3>{post.title}</h3>
                                            <span className={`post-status ${post.isActive ? 'active' : 'inactive'}`}>
                                                {post.isActive ? 'Active' : 'Inactive'}
                                            </span>
                                        </div>
                                        <p className="post-description">{post.description}</p>
                                        <div className="post-details">
                                            <span>📍 {post.locationName}</span>
                                            <span>💰 ₹{post.cost} {post.costUnit}</span>
                                            {post.duration && <span>⏱️ {post.duration}</span>}
                                        </div>
                                        {post.languages?.length > 0 && (
                                            <div className="post-tags">
                                                {post.languages.map((l, i) => <span key={i} className="tag">{l}</span>)}
                                            </div>
                                        )}
                                        <div className="post-actions">
                                            <button className="btn-edit" onClick={() => { setEditingPost(post); setShowPostForm(true); }}>
                                                ✏️ Edit
                                            </button>
                                            <button className="btn-delete" onClick={() => handleDeletePost(post._id)}>
                                                🗑️ Delete
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Bookings Tab */}
                    {activeTab === 'bookings' && (
                        <div>
                            {bookings.length === 0 && (
                                <div className="empty-state"><p>📅 No bookings yet.</p></div>
                            )}
                            <div className="bookings-list">
                                {bookings.map(booking => (
                                    <div key={booking._id} className="booking-card">
                                        <div className="booking-header">
                                            <h4>{booking.touristName}</h4>
                                            <span className="booking-status" style={{ color: statusColor[booking.status], borderColor: statusColor[booking.status] }}>
                                                {booking.status.toUpperCase()}
                                            </span>
                                        </div>
                                        <div className="booking-details">
                                            <p><strong>📧</strong> {booking.touristEmail}</p>
                                            <p><strong>📍</strong> {booking.locationName}</p>
                                            <p><strong>📅</strong> {new Date(booking.startDate).toLocaleDateString()} — {new Date(booking.endDate).toLocaleDateString()}</p>
                                            <p><strong>💰</strong> ₹{booking.totalCost}</p>
                                            {booking.message && <p><strong>💬</strong> {booking.message}</p>}
                                        </div>
                                        {booking.status === 'pending' && (
                                            <div className="booking-actions">
                                                <button className="btn-confirm" onClick={() => handleBookingAction(booking._id, 'confirmed')}>
                                                    ✅ Accept
                                                </button>
                                                <button className="btn-reject" onClick={() => handleBookingAction(booking._id, 'cancelled')}>
                                                    ❌ Reject
                                                </button>
                                            </div>
                                        )}
                                        {booking.status === 'confirmed' && (
                                            <div className="booking-actions">
                                                <button className="btn-complete" onClick={() => handleBookingAction(booking._id, 'completed')}>
                                                    ✅ Mark as Completed
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Reviews Tab */}
                    {activeTab === 'reviews' && (
                        <div>
                            {reviews.length === 0 && (
                                <div className="empty-state"><p>⭐ No reviews yet.</p></div>
                            )}
                            <div className="reviews-list">
                                {reviews.map(review => (
                                    <div key={review._id} className="review-card">
                                        <div className="review-header">
                                            <span className="reviewer-name">{review.touristName}</span>
                                            <span className="review-stars">{renderStars(review.rating)}</span>
                                        </div>
                                        <p className="review-comment">{review.comment}</p>
                                        <div className="review-meta">
                                            {review.locationName && <span>📍 {review.locationName}</span>}
                                            <span>📅 {new Date(review.createdAt).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default GuideDashboard;
