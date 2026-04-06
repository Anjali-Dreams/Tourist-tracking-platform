import { useState } from 'react';
import EmergencyIntelligence from './EmergencyIntelligence';

const SOSButton = ({ user, location, socket }) => {
    const [showIntelligence, setShowIntelligence] = useState(false);

    const isLocationReady = !!location;

    return (
        <div className="sos-container">
            <button
                className={`sos-btn-large ${!isLocationReady ? 'disabled' : ''}`}
                onClick={() => isLocationReady && setShowIntelligence(true)}
                disabled={!isLocationReady}
                style={{
                    opacity: isLocationReady ? 1 : 0.6,
                    cursor: isLocationReady ? 'pointer' : 'not-allowed'
                }}
            >
                {!isLocationReady ? 'Locating...' : 'SOS'}
            </button>
            <div className="sos-label">
                {isLocationReady ? 'Emergency Help' : 'Waiting for GPS...'}
            </div>

            {showIntelligence && (
                <EmergencyIntelligence
                    user={user}
                    location={location}
                    onClose={() => setShowIntelligence(false)}
                />
            )}
        </div>
    );
};

export default SOSButton;
