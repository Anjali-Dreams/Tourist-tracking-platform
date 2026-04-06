import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import Navbar from '../components/Navbar';
import './Login.css';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [activeRole, setActiveRole] = useState('tourist');
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();
    const [error, setError] = useState('');

    const roles = [
        { key: 'tourist', label: 'Tourist', icon: '🌍', color: '#06b6d4' },
        { key: 'guide', label: 'Guide', icon: '🧭', color: '#10b981' },
        { key: 'admin', label: 'Admin', icon: '🛡️', color: '#8b5cf6' },
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        const result = await login(email, password);
        if (result.success) {
            const role = result.user?.role;
            if (role === 'admin') {
                navigate('/admin');
            } else if (role === 'guide') {
                navigate('/guide-dashboard');
            } else {
                navigate('/dashboard');
            }
        } else {
            setError(result.message);
        }
    };

    const activeRoleData = roles.find(r => r.key === activeRole);

    return (
        <div className="login-page-container">
            <Navbar />
            <div className="login-content">
                <div className="glass-card">
                    <div className="login-header">
                        <h2>Welcome Back</h2>
                        <p className="login-subtitle">Continue your safe travel journey</p>
                    </div>

                    {/* Role Tabs */}
                    <div className="role-tabs">
                        {roles.map((role) => (
                            <button
                                key={role.key}
                                className={`role-tab ${activeRole === role.key ? 'active' : ''}`}
                                onClick={() => setActiveRole(role.key)}
                                style={{
                                    '--tab-color': role.color,
                                    borderColor: activeRole === role.key ? role.color : 'transparent',
                                    background: activeRole === role.key
                                        ? `${role.color}15`
                                        : 'rgba(255,255,255,0.05)',
                                }}
                            >
                                <span className="role-icon">{role.icon}</span>
                                <span className="role-label">{role.label}</span>
                            </button>
                        ))}
                    </div>

                    <div
                        className="role-indicator"
                        style={{ background: `linear-gradient(135deg, ${activeRoleData.color}22, ${activeRoleData.color}08)`, border: `1px solid ${activeRoleData.color}33` }}
                    >
                        <span style={{ fontSize: '1.1rem' }}>{activeRoleData.icon}</span>
                        <span style={{ color: activeRoleData.color, fontWeight: 600, fontSize: '0.85rem' }}>
                            Logging in as {activeRoleData.label}
                        </span>
                    </div>

                    {error && <div className="error-message">{error}</div>}

                    <form onSubmit={handleSubmit} className="glass-form">
                        <div className="form-group">
                            <label>Email Address</label>
                            <input
                                type="email"
                                className="glass-input"
                                placeholder={`${activeRole}@example.com`}
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Password</label>
                            <input
                                type="password"
                                className="glass-input"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            className="btn-glass-auth"
                            style={{
                                background: `linear-gradient(135deg, ${activeRoleData.color}, ${activeRoleData.color}cc)`,
                            }}
                        >
                            Login as {activeRoleData.label}
                        </button>
                    </form>

                    <div className="auth-footer">
                        Don't have an account? <Link to="/register">Register now</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
