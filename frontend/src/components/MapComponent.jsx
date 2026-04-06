import { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup, useMap, FeatureGroup, Circle } from 'react-leaflet';
import { EditControl } from 'react-leaflet-draw';
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

// Fix for Leaflet default icon not showing
let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});

import { API_URL } from '../config';

L.Marker.prototype.options.icon = DefaultIcon;

const LocationMarker = ({ setLocation, setLocationError, emitLocation, role }) => {
    const map = useMap();

    useEffect(() => {
        if (role === 'tourist') {
            map.locate({ 
                setView: true, 
                maxZoom: 16, 
                watch: true, 
                enableHighAccuracy: true,
                timeout: 10000 // 10 seconds timeout
            });
        }

        const handleLocationFound = (e) => {
            console.log('Location found:', e.latlng);
            setLocation(e.latlng);
            emitLocation && emitLocation(e.latlng);
        };

        const handleLocationError = (e) => {
            console.error('Location error:', e.message);
            setLocationError(e.message);
        };

        map.on('locationfound', handleLocationFound);
        map.on('locationerror', handleLocationError);

        return () => {
            map.off('locationfound', handleLocationFound);
            map.off('locationerror', handleLocationError);
        };
    }, [map, setLocation, emitLocation, role, setLocationError]);

    return null;
};

const MapComponent = ({ user, role, users, alerts, emitLocation }) => {
    const [location, setLocation] = useState(null);
    const [locationError, setLocationError] = useState(null);
    const [helpers, setHelpers] = useState([]);
    const [incidents, setIncidents] = useState([]);
    const [safeZones, setSafeZones] = useState([]); // state for safe zones
    const [showReportModal, setShowReportModal] = useState(false);
    const [reportData, setReportData] = useState({ type: '', description: '' });

    useEffect(() => {
        const fetchTrustData = async () => {
            if (!user) return;
            try {
                const helperRes = await axios.get(`${API_URL}/api/trust/helpers`, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                setHelpers(helperRes.data);

                const incidentRes = await axios.get(`${API_URL}/api/trust/incidents/heatmap`, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                setIncidents(incidentRes.data);

                // Fetch Safe Zones
                const safeZonesRes = await axios.get(`${API_URL}/api/tracking/safezones`, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                setSafeZones(safeZonesRes.data);

            } catch (err) {
                console.error('Error fetching map data:', err);
            }
        };

        fetchTrustData();
    }, [user]);

    // Handle creation of a new Safe Zone
    const onCreated = async (e) => {
        const { layerType, layer } = e;
        if (layerType === 'circle') {
            const { lat, lng } = layer.getLatLng();
            const radius = layer.getRadius();
            
            try {
                const res = await axios.post(`${API_URL}/api/tracking/safezones`, {
                    name: `Zone ${Math.floor(Math.random() * 1000)}`,
                    coordinates: [lng, lat],
                    radius: radius
                }, {
                    headers: { Authorization: `Bearer ${user?.token}` }
                });
                // Add the new zone directly from response
                setSafeZones(prev => [...prev, res.data]);
                alert("Safe Zone created!");
            } catch (error) {
                console.error("Failed to create safe zone:", error);
                alert("Failed to create safe zone. Are you an Admin/Guide?");
            }
        }
    };

    const handleReportSubmit = async () => {
        if (!reportData.type || !reportData.description || !location) return;

        try {
            await axios.post(
                `${API_URL}/api/trust/report-incident`,
                {
                    location: { latitude: location.lat, longitude: location.lng },
                    ...reportData,
                    severity: 'Medium'
                },
                { headers: { Authorization: `Bearer ${user.token}` } }
            );
            setShowReportModal(false);
            setReportData({ type: '', description: '' });
            alert('Incident reported successfully. It will appear on the map after moderation.');
        } catch (err) {
            console.error('Error reporting incident:', err);
        }
    };


    return (
        <div style={{ position: 'relative', height: '100%', width: '100%' }}>
            <MapContainer
                center={[51.505, -0.09]} // Default center
                zoom={13}
                style={{ height: '100%', width: '100%' }}
            >
                <TileLayer
                    url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />

                {/* Current User Marker (for Tourist) */}
                {role === 'tourist' && location && (
                    <Marker position={location}>
                        <Popup>You are here</Popup>
                    </Marker>
                )}

                <LocationMarker
                    setLocation={setLocation}
                    setLocationError={setLocationError}
                    emitLocation={emitLocation}
                    role={role}
                />

                {/* Trust Network: Verified Helpers */}
                {helpers && helpers.map(helper => (
                    <Marker
                        key={helper._id}
                        position={[helper.location?.latitude || 51.5, helper.location?.longitude || -0.09]}
                        icon={L.divIcon({
                            className: 'helper-marker',
                            html: `<div class="helper-badge">${helper.verificationType === 'Hotel' ? '🏨' : '🛡️'}</div>`,
                            iconSize: [30, 30]
                        })}
                    >
                        <Popup>
                            <strong>Verified Helper:</strong> {helper.username} <br />
                            <strong>Type:</strong> {helper.verificationType} <br />
                            <span className="badge-gov">{helper.badgeType} Badge</span>
                        </Popup>
                    </Marker>
                ))}

                {/* Safety Heatmap: Moderated Incidents */}
                {incidents && incidents.map(incident => (
                    <Circle
                        key={incident._id}
                        center={[incident.location.coordinates[1], incident.location.coordinates[0]]}
                        pathOptions={{
                            fillColor: incident.severity === 'High' ? 'red' : 'orange',
                            color: 'transparent',
                            fillOpacity: 0.4
                        }}
                        radius={200}
                    >
                        <Popup>
                            <strong>{incident.type} Alert</strong> <br />
                            Severity: {incident.severity}
                        </Popup>
                    </Circle>
                ))}

                {/* Admin View: Other Users */}
                {role === 'admin' &&
                    users &&
                    users.map((user) => (
                        <Marker
                            key={user.userId}
                            position={[user.location.latitude, user.location.longitude]}
                        >
                            <Popup>
                                <strong>User:</strong> {user.username} <br />
                                <strong>Email:</strong> {user.email} <br />
                                <strong>Contact:</strong> {user.contactInfo} <br />
                                <strong>Last Seen:</strong> {new Date(user.timestamp).toLocaleTimeString()}
                            </Popup>
                        </Marker>
                    ))}

                {/* Admin View: Alerts */}
                {role === 'admin' &&
                    alerts &&
                    alerts.map((alert) => (
                        <Marker
                            key={alert._id}
                            position={[
                                alert.location.coordinates[1],
                                alert.location.coordinates[0],
                            ]}
                        >
                            <Popup>
                                <strong>SOS:</strong> {alert.type} <br />
                                <strong>User:</strong> {alert.userId?.username || 'Unknown'} <br />
                                <strong>Email:</strong> {alert.userId?.email || 'N/A'} <br />
                                <strong>Contact:</strong> {alert.userId?.contactInfo || 'N/A'} <br />
                                <strong>Status:</strong> {alert.status}
                            </Popup>
                        </Marker>
                    ))}

                {/* --- SAFE ZONES --- */}
                <FeatureGroup>
                    {(role === 'admin' || role === 'guide') && (
                        <EditControl
                            position="topright"
                            onCreated={onCreated}
                            draw={{
                                rectangle: false,
                                polygon: false,
                                polyline: false,
                                circlemarker: false,
                                marker: false,
                                circle: true // Only allow drawing circles for safe zones
                            }}
                            edit={{
                                edit: false, // Turn off editing existing zones via UI for simplicity now
                                remove: false 
                            }}
                        />
                    )}
                    
                    {/* Render existing Safe Zones */}
                    {safeZones.map((zone) => (
                        <Circle
                            key={zone._id}
                            center={[zone.coordinates.coordinates[1], zone.coordinates.coordinates[0]]}
                            radius={zone.radius}
                            pathOptions={{ color: 'green', fillColor: 'green', fillOpacity: 0.2 }}
                        >
                            <Popup>
                                <strong>{zone.name}</strong><br />
                                Safe Zone
                            </Popup>
                        </Circle>
                    ))}
                </FeatureGroup>

            </MapContainer>

            {/* Report Incident FAB */}
            {role === 'tourist' && location && (
                <button
                    className="report-incident-fab"
                    onClick={() => setShowReportModal(true)}
                >
                    🚩 Report Issue
                </button>
            )}

            {showReportModal && (
                <div className="incident-modal-overlay">
                    <div className="incident-modal">
                        <h3>Report Safety Incident</h3>
                        <p>Your report will help other tourists stay safe.</p>
                        <select onChange={(e) => setReportData({ ...reportData, type: e.target.value })}>
                            <option value="">Select Incident Type</option>
                            <option value="Theft">Theft</option>
                            <option value="Harassment">Harassment</option>
                            <option value="Scam">Scam</option>
                            <option value="Unsafe Area">Unsafe Area</option>
                        </select>
                        <textarea
                            placeholder="Describe what happened..."
                            onChange={(e) => setReportData({ ...reportData, description: e.target.value })}
                        />
                        <div className="modal-actions">
                            <button onClick={handleReportSubmit} className="btn-submit">Submit Report</button>
                            <button onClick={() => setShowReportModal(false)} className="btn-cancel">Cancel</button>
                        </div>
                    </div>
                </div>
            )}


        </div>
    );
};

export default MapComponent;
