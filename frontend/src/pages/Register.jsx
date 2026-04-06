import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import Navbar from '../components/Navbar';
import './Login.css';

const Register = () => {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        role: 'tourist',
        contactInfo: '',
        // Guide-specific fields
        guideProfile: {
            bio: '',
            cost: '',
            costUnit: 'per day',
            languages: '',
            specializations: '',
            locationName: '',
            contactNumber: '',
        },
    });
    const { register } = useContext(AuthContext);
    const navigate = useNavigate();
    const [error, setError] = useState('');

    const { username, email, password, role, contactInfo, guideProfile } = formData;

    const onChange = (e) => {
        const { name, value } = e.target;
        if (name.startsWith('guide_')) {
            const field = name.replace('guide_', '');
            setFormData({
                ...formData,
                guideProfile: { ...formData.guideProfile, [field]: value },
            });
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const submitData = {
            username,
            email,
            password,
            role,
            contactInfo,
        };

        if (role === 'guide') {
            submitData.guideProfile = {
                bio: guideProfile.bio,
                cost: Number(guideProfile.cost) || 0,
                costUnit: guideProfile.costUnit,
                languages: guideProfile.languages ? guideProfile.languages.split(',').map(s => s.trim()) : [],
                specializations: guideProfile.specializations ? guideProfile.specializations.split(',').map(s => s.trim()) : [],
                locationName: guideProfile.locationName,
                contactNumber: guideProfile.contactNumber || contactInfo,
            };
        }

        const result = await register(submitData);
        if (result.success) {
            const r = result.user?.role;
            if (r === 'admin') navigate('/admin');
            else if (r === 'guide') navigate('/guide-dashboard');
            else navigate('/dashboard');
        } else {
            setError(result.message);
        }
    };

    const roleColors = {
        tourist: '#06b6d4',
        guide: '#10b981',
        admin: '#8b5cf6',
    };

    return (
        <div className="login-page-container">
            <Navbar />
            <div className="login-content">
                <div className="glass-card" style={{ maxWidth: '520px' }}>
                    <div className="login-header">
                        <h2>Create Account</h2>
                        <p className="login-subtitle">Join SafeTravels for a secure journey</p>
                    </div>

                    {error && <div className="error-message">{error}</div>}

                    <form onSubmit={handleSubmit} className="glass-form">
                        <div className="form-group">
                            <label>Username</label>
                            <input
                                type="text"
                                className="glass-input"
                                name="username"
                                placeholder="Traveler123"
                                value={username}
                                onChange={onChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Email Address</label>
                            <input
                                type="email"
                                className="glass-input"
                                name="email"
                                placeholder="user@example.com"
                                value={email}
                                onChange={onChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Password</label>
                            <input
                                type="password"
                                className="glass-input"
                                name="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={onChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Role</label>
                            <select
                                className="glass-input"
                                name="role"
                                value={role}
                                onChange={onChange}
                                style={{ WebkitAppearance: 'none', MozAppearance: 'none', appearance: 'none', backgroundColor: 'rgba(255,255,255,0.1)' }}
                            >
                                <option style={{ color: "black" }} value="tourist">🌍 Tourist</option>
                                <option style={{ color: "black" }} value="guide">🧭 Guide</option>
                                <option style={{ color: "black" }} value="admin">🛡️ Admin</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Contact Info</label>
                            <input
                                type="text"
                                className="glass-input"
                                name="contactInfo"
                                placeholder="Phone number"
                                value={contactInfo}
                                onChange={onChange}
                            />
                        </div>

                        {/* Guide-specific fields */}
                        {role === 'guide' && (
                            <div className="guide-fields-section">
                                <div className="guide-fields-header">
                                    <span>🧭</span> Guide Profile Details
                                </div>
                                <div className="form-group">
                                    <label>Bio / About You</label>
                                    <textarea
                                        className="glass-input"
                                        name="guide_bio"
                                        placeholder="Tell tourists about yourself and your experience..."
                                        value={guideProfile.bio}
                                        onChange={onChange}
                                        rows={3}
                                        style={{ resize: 'vertical', minHeight: '60px' }}
                                    />
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Cost (₹)</label>
                                        <input
                                            type="number"
                                            className="glass-input"
                                            name="guide_cost"
                                            placeholder="1500"
                                            value={guideProfile.cost}
                                            onChange={onChange}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Cost Unit</label>
                                        <select
                                            className="glass-input"
                                            name="guide_costUnit"
                                            value={guideProfile.costUnit}
                                            onChange={onChange}
                                            style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}
                                        >
                                            <option style={{ color: "black" }} value="per day">Per Day</option>
                                            <option style={{ color: "black" }} value="per hour">Per Hour</option>
                                            <option style={{ color: "black" }} value="per trip">Per Trip</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label>Location</label>
                                    <input
                                        type="text"
                                        className="glass-input"
                                        name="guide_locationName"
                                        placeholder="e.g., Jaipur, Rajasthan"
                                        value={guideProfile.locationName}
                                        onChange={onChange}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Languages (comma separated)</label>
                                    <input
                                        type="text"
                                        className="glass-input"
                                        name="guide_languages"
                                        placeholder="English, Hindi, French"
                                        value={guideProfile.languages}
                                        onChange={onChange}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Specializations (comma separated)</label>
                                    <input
                                        type="text"
                                        className="glass-input"
                                        name="guide_specializations"
                                        placeholder="Heritage, Adventure, Food Tours"
                                        value={guideProfile.specializations}
                                        onChange={onChange}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Contact Number</label>
                                    <input
                                        type="text"
                                        className="glass-input"
                                        name="guide_contactNumber"
                                        placeholder="+91 9876543210"
                                        value={guideProfile.contactNumber}
                                        onChange={onChange}
                                    />
                                </div>
                            </div>
                        )}

                        <button
                            type="submit"
                            className="btn-glass-auth"
                            style={{
                                background: `linear-gradient(135deg, ${roleColors[role]}, ${roleColors[role]}cc)`,
                            }}
                        >
                            Register as {role === 'tourist' ? '🌍 Tourist' : role === 'guide' ? '🧭 Guide' : '🛡️ Admin'}
                        </button>
                    </form>

                    <div className="auth-footer">
                        Already have an account? <Link to="/login">Login here</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
