import { useState, useEffect } from 'react';
import axios from 'axios';
import './EmergencyIntelligence.css';

import { API_URL } from '../config';

const EmergencyIntelligence = ({ user, location, onClose }) => {
    const [incidentType, setIncidentType] = useState(null);
    const [isSilent, setIsSilent] = useState(false);
    const [step, setStep] = useState(1); // 1: Select Type, 2: Confirmation/Auto-routing
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);

    const incidentTypes = [
        { id: 'Accident', icon: '🚗', label: 'Accident', color: '#f59e0b' },
        { id: 'Medical', icon: '🏥', label: 'Medical', color: '#ef4444' },
        { id: 'Harassment', icon: '🛡️', label: 'Harassment', color: '#8b5cf6' },
        { id: 'Lost Passport', icon: '🛂', label: 'Lost Passport', color: '#3b82f6' },
        { id: 'Natural Disaster', icon: '🌋', label: 'Natural Disaster', color: '#10b981' },
        { id: 'Other', icon: '🆘', label: 'Other', color: '#6b7280' },
    ];

    const handleTrigger = async () => {
        if (!location) {
            setError('Location not available. Please enable GPS.');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${user.token}`,
                },
            };

            await axios.post(
                `${API_URL}/api/emergency/trigger`,
                {
                    location: {
                        latitude: location.lat,
                        longitude: location.lng,
                    },
                    incidentType,
                    isSilent,
                },
                config
            );

            setSuccess(true);
            setTimeout(() => {
                onClose();
            }, 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to trigger SOS');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="emergency-overlay fade-in">
            <div className="emergency-modal slide-up">
                <button className="close-btn" onClick={onClose}>&times;</button>

                {success ? (
                    <div className="success-screen">
                        <div className="success-icon">✅</div>
                        <h2>Help is on the way!</h2>
                        <p>Local authorities and your trusted contacts have been alerted.</p>
                        <div className="routing-status">
                            <p>Auto-routing to: <strong>Nearest Help Center</strong></p>
                        </div>
                    </div>
                ) : (
                    <>
                        <header className="emergency-header">
                            <h1>Emergency Intelligence</h1>
                            <p>Select the type of emergency for optimized response</p>
                        </header>

                        <div className="incident-grid">
                            {incidentTypes.map((type) => (
                                <div
                                    key={type.id}
                                    className={`incident-card ${incidentType === type.id ? 'active' : ''}`}
                                    onClick={() => setIncidentType(type.id)}
                                    style={{ '--accent-color': type.color }}
                                >
                                    <span className="icon">{type.icon}</span>
                                    <span className="label">{type.label}</span>
                                </div>
                            ))}
                        </div>

                        <div className="silent-mode-toggle">
                            <div className="toggle-info">
                                <h3>Silent SOS Mode</h3>
                                <p>Discreetly alert authorities without interface feedback</p>
                            </div>
                            <label className="switch">
                                <input
                                    type="checkbox"
                                    checked={isSilent}
                                    onChange={(e) => setIsSilent(e.target.checked)}
                                />
                                <span className="slider round"></span>
                            </label>
                        </div>

                        {error && <div className="error-msg">{error}</div>}

                        <button
                            className={`trigger-sos-btn ${!incidentType || loading ? 'disabled' : ''}`}
                            onClick={handleTrigger}
                            disabled={!incidentType || loading}
                        >
                            {loading ? <span className="loader"></span> : 'TRIGGER SMART SOS'}
                        </button>

                        <footer className="emergency-footer">
                            <p>Auto-sharing: Location, Profile & Medical Data</p>
                        </footer>
                    </>
                )}
            </div>
        </div>
    );
};

export default EmergencyIntelligence;
