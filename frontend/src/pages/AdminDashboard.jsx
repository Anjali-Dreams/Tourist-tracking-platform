import { useEffect, useState, useContext } from 'react';
import AuthContext from '../context/AuthContext';
import MapComponent from '../components/MapComponent';
import Navbar from '../components/Navbar';
import ChatComponent from '../components/ChatComponent';
import socket from '../socket';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

import { API_URL } from '../config';

const AdminDashboard = () => {
    const { user } = useContext(AuthContext);
    const [users, setUsers] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [chatWith, setChatWith] = useState(null);
    const [activeTab, setActiveTab] = useState('overview');
    const [reports, setReports] = useState(null);
    const [allUsers, setAllUsers] = useState([]);
    const [allGuides, setAllGuides] = useState([]);
    const [allBookings, setAllBookings] = useState([]);
    const [allReviews, setAllReviews] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        if (!user) { navigate('/login'); return; }
        if (user.role !== 'admin') { navigate('/dashboard'); }
    }, [user, navigate]);

    useEffect(() => {
        if (!user) return;
        fetchAlerts();
        fetchReports();

        socket.on('location-update', (data) => {
            setUsers((prev) => {
                const idx = prev.findIndex((u) => u.userId === data.userId);
                if (idx !== -1) { const n = [...prev]; n[idx] = data; return n; }
                return [...prev, data];
            });
        });
        socket.on('alert-new', (newAlert) => {
            setAlerts((prev) => [newAlert, ...prev]);
        });
        socket.on('emergency-new', (e) => {
            setAlerts((prev) => [{ ...e, type: e.incidentType, timestamp: e.createdAt, isSmart: true }, ...prev]);
        });
        socket.on('alert-resolved', (r) => {
            setAlerts((prev) => prev.filter((a) => a._id !== r._id));
        });

        return () => {
            socket.off('location-update');
            socket.off('alert-new');
            socket.off('emergency-new');
            socket.off('alert-resolved');
        };
    }, [user]);

    const fetchAlerts = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/alerts/active`, {
                headers: { Authorization: `Bearer ${user.token}` },
            });
            setAlerts(data);
        } catch (err) { console.error(err); }
    };

    const fetchReports = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/admin/reports`, {
                headers: { Authorization: `Bearer ${user.token}` },
            });
            setReports(data);
        } catch (err) { console.error(err); }
    };

    const fetchAllUsers = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/admin/users`, {
                headers: { Authorization: `Bearer ${user.token}` },
            });
            setAllUsers(data);
        } catch (err) { console.error(err); }
    };

    const fetchAllGuides = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/admin/guides`, {
                headers: { Authorization: `Bearer ${user.token}` },
            });
            setAllGuides(data);
        } catch (err) { console.error(err); }
    };

    const fetchAllBookings = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/bookings/all`, {
                headers: { Authorization: `Bearer ${user.token}` },
            });
            setAllBookings(data);
        } catch (err) { console.error(err); }
    };

    const fetchAllReviews = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/reviews/all`, {
                headers: { Authorization: `Bearer ${user.token}` },
            });
            setAllReviews(data);
        } catch (err) { console.error(err); }
    };

    const handleTabChange = (tab) => {
        setActiveTab(tab);
        if (tab === 'users' && allUsers.length === 0) fetchAllUsers();
        if (tab === 'guides' && allGuides.length === 0) fetchAllGuides();
        if (tab === 'bookings' && allBookings.length === 0) fetchAllBookings();
        if (tab === 'reviews' && allReviews.length === 0) fetchAllReviews();
    };

    const resolveAlert = async (alert) => {
        try {
            const url = alert.isSmart
                ? `${API_URL}/api/emergency/resolve/${alert._id}`
                : `${API_URL}/api/alerts/resolve/${alert._id}`;
            await axios.put(url, {}, { headers: { Authorization: `Bearer ${user.token}` } });
            fetchAlerts();
        } catch (err) { console.error(err); }
    };

    return (
        <div className='dashboard-container'>
            <Navbar />
            <div className='dashboard-content'>
                <div className='sidebar admin-sidebar'>
                    <h2>🛡️ Control Center</h2>
                    <div className='user-info-card'>
                        <p><strong>Admin:</strong> {user?.username}</p>
                        <p><strong>Status:</strong> <span className='badge badge-success'>Online</span></p>
                    </div>

                    {/* Admin Tabs */}
                    <div className="admin-tabs">
                        {['overview', 'alerts', 'users', 'guides', 'bookings', 'reviews'].map(tab => (
                            <button
                                key={tab}
                                className={`admin-tab ${activeTab === tab ? 'active' : ''}`}
                                onClick={() => handleTabChange(tab)}
                            >
                                {tab === 'overview' && '📊'}
                                {tab === 'alerts' && '🚨'}
                                {tab === 'users' && '👥'}
                                {tab === 'guides' && '🧭'}
                                {tab === 'bookings' && '📅'}
                                {tab === 'reviews' && '⭐'}
                                {' '}{tab.charAt(0).toUpperCase() + tab.slice(1)}
                                {tab === 'alerts' && alerts.length > 0 && (
                                    <span className="admin-badge">{alerts.length}</span>
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Overview Tab */}
                    {activeTab === 'overview' && reports && (
                        <div className="admin-stats-grid">
                            <div className="admin-stat-card">
                                <span className="admin-stat-num">{reports.users?.total || 0}</span>
                                <span className="admin-stat-label">Total Users</span>
                            </div>
                            <div className="admin-stat-card">
                                <span className="admin-stat-num">{reports.users?.tourists || 0}</span>
                                <span className="admin-stat-label">Tourists</span>
                            </div>
                            <div className="admin-stat-card">
                                <span className="admin-stat-num">{reports.users?.guides || 0}</span>
                                <span className="admin-stat-label">Guides</span>
                            </div>
                            <div className="admin-stat-card">
                                <span className="admin-stat-num">{reports.bookings?.total || 0}</span>
                                <span className="admin-stat-label">Bookings</span>
                            </div>
                            <div className="admin-stat-card">
                                <span className="admin-stat-num">{reports.bookings?.pending || 0}</span>
                                <span className="admin-stat-label">Pending</span>
                            </div>
                            <div className="admin-stat-card">
                                <span className="admin-stat-num">{reports.reviews?.total || 0}</span>
                                <span className="admin-stat-label">Reviews</span>
                            </div>
                            <div className="admin-stat-card alert-stat">
                                <span className="admin-stat-num">{reports.alerts?.total || 0}</span>
                                <span className="admin-stat-label">Alerts</span>
                            </div>
                            <div className="admin-stat-card">
                                <span className="admin-stat-num">{reports.guidePosts?.active || 0}</span>
                                <span className="admin-stat-label">Active Posts</span>
                            </div>
                        </div>
                    )}

                    {/* Alerts Tab */}
                    {activeTab === 'alerts' && (
                        <div className="alerts-list">
                            {alerts.length === 0 && <p style={{ color: '#64748b' }}>No active emergencies.</p>}
                            {alerts.map((alert) => (
                                <div key={alert._id} className={`alert-item ${alert.isSmart ? 'smart-alert' : ''}`}>
                                    <h4>
                                        {alert.type}
                                        <span className={`badge ${alert.severity === 'Critical' ? 'badge-danger' : 'badge-warning'}`}>
                                            {alert.isSmart ? `SOS: ${alert.severity}` : 'SOS'}
                                        </span>
                                    </h4>
                                    <div className="alert-details">
                                        <p><strong>User:</strong> {alert.userId?.username || 'Unknown'}</p>
                                        <p><strong>Email:</strong> {alert.userId?.email || 'N/A'}</p>
                                        <p><strong>Contact:</strong> {alert.userId?.contactInfo || 'N/A'}</p>
                                        <p><strong>Time:</strong> {new Date(alert.timestamp || alert.createdAt).toLocaleString()}</p>
                                    </div>
                                    <div className="alert-actions">
                                        <button className='btn-resolve' onClick={() => resolveAlert(alert)}>Resolve</button>
                                        <button className='btn-resolve' style={{ marginLeft: '10px', backgroundColor: '#3b82f6' }}
                                            onClick={() => setChatWith(alert.userId)}>Chat</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Users Tab */}
                    {activeTab === 'users' && (
                        <div className="admin-table-section">
                            {allUsers.map(u => (
                                <div key={u._id} className="admin-user-card">
                                    <div className="auc-header">
                                        <strong>{u.username}</strong>
                                        <span className={`role-badge role-${u.role}`}>{u.role}</span>
                                    </div>
                                    <p>📧 {u.email}</p>
                                    <p>📞 {u.contactInfo || 'N/A'}</p>
                                    <p>📅 Joined: {new Date(u.createdAt).toLocaleDateString()}</p>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Guides Tab */}
                    {activeTab === 'guides' && (
                        <div className="admin-table-section">
                            {allGuides.map(g => (
                                <div key={g._id} className="admin-user-card guide-card">
                                    <div className="auc-header">
                                        <strong>🧭 {g.username}</strong>
                                        <span className="guide-rating">
                                            ★ {g.guideProfile?.averageRating?.toFixed(1) || '0.0'} ({g.guideProfile?.totalReviews || 0})
                                        </span>
                                    </div>
                                    <p>📧 {g.email}</p>
                                    <p>📍 {g.guideProfile?.locationName || 'Not set'}</p>
                                    <p>💰 ₹{g.guideProfile?.cost || 0} {g.guideProfile?.costUnit || ''}</p>
                                    <p>🗣️ {g.guideProfile?.languages?.join(', ') || 'Not specified'}</p>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Bookings Tab */}
                    {activeTab === 'bookings' && (
                        <div className="admin-table-section">
                            {allBookings.map(b => (
                                <div key={b._id} className="admin-booking-card">
                                    <div className="auc-header">
                                        <strong>{b.touristName} → {b.guideName}</strong>
                                        <span className={`booking-status-badge status-${b.status}`}>{b.status}</span>
                                    </div>
                                    <p>📍 {b.locationName}</p>
                                    <p>📅 {new Date(b.startDate).toLocaleDateString()} — {new Date(b.endDate).toLocaleDateString()}</p>
                                    <p>💰 ₹{b.totalCost}</p>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Reviews Tab */}
                    {activeTab === 'reviews' && (
                        <div className="admin-table-section">
                            {allReviews.map(r => (
                                <div key={r._id} className="admin-review-card">
                                    <div className="auc-header">
                                        <strong>{r.touristName} → {r.guideName}</strong>
                                        <span className="guide-rating">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                                    </div>
                                    <p className="review-text">"{r.comment}"</p>
                                    <p>📍 {r.locationName || 'N/A'} • 📅 {new Date(r.createdAt).toLocaleDateString()}</p>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Chat Panel */}
                    <div className="admin-chat-section" style={{ marginTop: '20px', flex: 1 }}>
                        <h3>Live Support</h3>
                        <ChatComponent user={user} chatWith={chatWith} socket={socket} />
                    </div>
                </div>
                <div className='map-container'>
                    <MapComponent role='admin' users={users} alerts={alerts} />
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
