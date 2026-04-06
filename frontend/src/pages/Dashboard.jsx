import { useEffect, useState, useContext } from 'react';
import AuthContext from '../context/AuthContext';
import MapComponent from '../components/MapComponent';
import SOSButton from '../components/SOSButton';
import Navbar from '../components/Navbar';
import ChatComponent from '../components/ChatComponent';
import AISafetyCompanion from '../components/AISafetyCompanion';
import TrustNetworkWidget from '../components/TrustNetworkWidget';
import GuidePostCard from '../components/GuidePostCard';
import BookingModal from '../components/BookingModal';
import ReviewModal from '../components/ReviewModal';
import socket from '../socket';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

import { API_URL } from '../config';

const Dashboard = () => {
    const { user, logout } = useContext(AuthContext);
    const [location, setLocation] = useState(null);
    const [activeSection, setActiveSection] = useState('map');
    const [guidePosts, setGuidePosts] = useState([]);
    const [myBookings, setMyBookings] = useState([]);
    const [selectedPost, setSelectedPost] = useState(null);
    const [reviewBooking, setReviewBooking] = useState(null);
    const [geoFenceAlert, setGeoFenceAlert] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        if (!user) {
            navigate('/login');
        }
    }, [user, navigate]);

    useEffect(() => {
        if (!user) return;
        fetchGuidePosts();
        fetchMyBookings();
        
        // Geo-fencing automation alert listener
        socket.on('safe-zone-alert', (data) => {
            if (data.userId === user._id) {
                setGeoFenceAlert(`🚨 UNSAFE ZONE ALERT: ${data.message} Please return to a designated safe zone immediately.`);
                setTimeout(() => setGeoFenceAlert(null), 15000);
            }
        });

        return () => {
            socket.off('safe-zone-alert');
        };
    }, [user]);

    const fetchGuidePosts = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/guide/posts`, {
                headers: { Authorization: `Bearer ${user.token}` },
            });
            setGuidePosts(data);
        } catch (err) { console.error(err); }
    };

    const fetchMyBookings = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/bookings/tourist`, {
                headers: { Authorization: `Bearer ${user.token}` },
            });
            setMyBookings(data);
        } catch (err) { console.error(err); }
    };

    const handleBook = async (bookingData) => {
        await axios.post(`${API_URL}/api/bookings`, bookingData, {
            headers: { Authorization: `Bearer ${user.token}` },
        });
        fetchMyBookings();
    };

    const handleReview = async (reviewData) => {
        await axios.post(`${API_URL}/api/reviews`, reviewData, {
            headers: { Authorization: `Bearer ${user.token}` },
        });
        fetchMyBookings();
    };

    const handleCancelBooking = async (bookingId) => {
        if (!window.confirm('Cancel this booking?')) return;
        await axios.put(`${API_URL}/api/bookings/${bookingId}/status`,
            { status: 'cancelled' },
            { headers: { Authorization: `Bearer ${user.token}` } }
        );
        fetchMyBookings();
    };

    const emitLocation = async (latlng) => {
        if (!user) return;
        setLocation(latlng);
        try {
            await axios.post(
                `${API_URL}/api/tracking/update-location`,
                {
                    coordinates: {
                        latitude: latlng.lat,
                        longitude: latlng.lng,
                    },
                },
                {
                    headers: {
                        Authorization: `Bearer ${user.token}`,
                    },
                }
            );
        } catch (error) {
            console.error('Error updating location:', error);
        }
    };

    const statusColor = {
        pending: '#f59e0b',
        confirmed: '#10b981',
        cancelled: '#ef4444',
        completed: '#6366f1',
    };

    return (
        <div className='dashboard-container'>
            <Navbar />
            <div className='dashboard-content'>
                
                {geoFenceAlert && (
                    <div className="geo-fence-overlay fade-in">
                        {geoFenceAlert}
                    </div>
                )}
                
                <div className="floating-sidebar">
                    <div className="glass-panel user-panel">
                        <h2 className="panel-title">My Dashboard</h2>
                        <div className="user-info">
                            <p><strong>Username:</strong> {user?.username}</p>
                            <p><strong>Email:</strong> {user?.email}</p>
                            <p><strong>Role:</strong> Tourist</p>
                            <p><strong>Status:</strong> <span className='badge badge-success'>Active</span></p>
                        </div>
                    </div>

                    {/* Section Tabs */}
                    <div className="glass-panel section-tabs-panel">
                        <button
                            className={`section-tab ${activeSection === 'map' ? 'active' : ''}`}
                            onClick={() => setActiveSection('map')}
                        >🗺️ Map</button>
                        <button
                            className={`section-tab ${activeSection === 'guides' ? 'active' : ''}`}
                            onClick={() => setActiveSection('guides')}
                        >🧭 Find Guides</button>
                        <button
                            className={`section-tab ${activeSection === 'bookings' ? 'active' : ''}`}
                            onClick={() => setActiveSection('bookings')}
                        >📅 My Bookings</button>
                    </div>

                    {user && activeSection === 'map' && (
                        <div className="glass-panel trust-panel">
                            <TrustNetworkWidget user={user} />
                        </div>
                    )}
                </div>

                <div className="floating-sos">
                    {user && <SOSButton user={user} location={location} socket={socket} />}
                </div>

                {/* Map View */}
                {activeSection === 'map' && (
                    <div className='map-fullscreen-container'>
                        <MapComponent user={user} role='tourist' emitLocation={emitLocation} />
                        {user && <AISafetyCompanion user={user} />}
                    </div>
                )}

                {/* Find Guides View */}
                {activeSection === 'guides' && (
                    <div className="guides-section">
                        <h2 className="section-title">🧭 Available Guides</h2>
                        {guidePosts.length === 0 ? (
                            <div className="empty-state-tourist"><p>No guides available yet. Check back soon!</p></div>
                        ) : (
                            <div className="guide-posts-grid">
                                {guidePosts.map(post => (
                                    <GuidePostCard
                                        key={post._id}
                                        post={post}
                                        onBook={(p) => setSelectedPost(p)}
                                        onChat={(p) => {/* future chat */}}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* My Bookings View */}
                {activeSection === 'bookings' && (
                    <div className="bookings-section">
                        <h2 className="section-title">📅 My Bookings</h2>
                        {myBookings.length === 0 ? (
                            <div className="empty-state-tourist"><p>No bookings yet. Find a guide to get started!</p></div>
                        ) : (
                            <div className="tourist-bookings-list">
                                {myBookings.map(booking => (
                                    <div key={booking._id} className="tourist-booking-card">
                                        <div className="tbc-header">
                                            <h4>{booking.guideName}</h4>
                                            <span className="tbc-status" style={{ color: statusColor[booking.status], borderColor: statusColor[booking.status] }}>
                                                {booking.status.toUpperCase()}
                                            </span>
                                        </div>
                                        <div className="tbc-details">
                                            <p>📍 {booking.locationName}</p>
                                            <p>📅 {new Date(booking.startDate).toLocaleDateString()} — {new Date(booking.endDate).toLocaleDateString()}</p>
                                            <p>💰 ₹{booking.totalCost}</p>
                                        </div>
                                        <div className="tbc-actions">
                                            {booking.status === 'pending' && (
                                                <button className="btn-cancel-booking" onClick={() => handleCancelBooking(booking._id)}>
                                                    ❌ Cancel
                                                </button>
                                            )}
                                            {booking.status === 'completed' && (
                                                <button className="btn-review" onClick={() => setReviewBooking(booking)}>
                                                    ⭐ Leave Review
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Booking Modal */}
            {selectedPost && (
                <BookingModal
                    guidePost={selectedPost}
                    user={user}
                    onClose={() => setSelectedPost(null)}
                    onBook={handleBook}
                />
            )}

            {/* Review Modal */}
            {reviewBooking && (
                <ReviewModal
                    booking={reviewBooking}
                    onClose={() => setReviewBooking(null)}
                    onSubmit={handleReview}
                />
            )}
        </div>
    );
};

export default Dashboard;
