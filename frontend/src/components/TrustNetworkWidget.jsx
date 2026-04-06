import { useState, useEffect } from 'react';
import axios from 'axios';
import './TrustNetworkWidget.css';

import { API_URL } from '../config';

const TrustNetworkWidget = ({ user }) => {
    const [helpers, setHelpers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHelpers = async () => {
            try {
                const { data } = await axios.get(
                    `${API_URL}/api/trust/helpers`,
                    { headers: { Authorization: `Bearer ${user.token}` } }
                );
                setHelpers(data);
            } catch (error) {
                console.error('Error fetching helpers:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchHelpers();
    }, [user]);

    if (loading) return null;

    return (
        <div className="trust-network-section">
            <h3 className="section-title-small">Verified Trust Network</h3>
            <div className="helpers-grid">
                {helpers.length === 0 ? (
                    <p className="no-data">No verified helpers in this area yet.</p>
                ) : (
                    helpers.map((helper) => (
                        <div key={helper._id} className="helper-card">
                            <div className="helper-main">
                                <span className="helper-icon">
                                    {helper.verificationType === 'Hotel' ? '🏨' :
                                        helper.verificationType === 'Volunteer' ? '🙋' :
                                            helper.verificationType === 'Hospital' ? '🏥' : '🏢'}
                                </span>
                                <div className="helper-info">
                                    <span className="helper-name">{helper.username}</span>
                                    <span className="helper-type">{helper.verificationType}</span>
                                </div>
                                {helper.badgeType !== 'None' && (
                                    <div className={`badge-indicator ${helper.badgeType.toLowerCase()}`}>
                                        {helper.badgeType === 'Government' ? '🏛️' : '🛡️'}
                                    </div>
                                )}
                            </div>
                            <div className="helper-details">
                                <p><strong>Address:</strong> {helper.helperMetadata?.address}</p>
                                <p><strong>Status:</strong> <span className="status-available">Available</span></p>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default TrustNetworkWidget;
