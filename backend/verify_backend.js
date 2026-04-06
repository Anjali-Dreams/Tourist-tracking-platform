require('dotenv').config();
const axios = require('axios');
const io = require('socket.io-client');

const SOCKET_URL = process.env.SOCKET_URL || 'http://localhost:5000';
const API_URL = `${SOCKET_URL}/api`;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const runVerification = async () => {
    console.log('Starting verification...');

    // 1. Connect Socket
    const socket = io(SOCKET_URL);
    let locationUpdateReceived = false;
    let alertReceived = false;
    let alertResolvedReceived = false;

    socket.on('connect', () => {
        console.log('Socket connected');
    });

    socket.on('location-update', (data) => {
        console.log('Socket: location-update received', JSON.stringify(data));
        if (data.email && data.contactInfo) {
            console.log('SUCCESS: Email and Contact Info found in location update');
        } else {
            console.error('FAILURE: Email or Contact Info MISSING in location update');
        }
        locationUpdateReceived = true;
    });

    socket.on('alert-new', (data) => {
        console.log('Socket: alert-new received', JSON.stringify(data));
        if (data.userId && data.userId.email && data.userId.contactInfo) {
            console.log('SUCCESS: Email and Contact Info found in alert');
        } else {
            console.error('FAILURE: Email or Contact Info MISSING in alert');
        }
        alertReceived = true;
    });

    socket.on('alert-resolved', (data) => {
        console.log('Socket: alert-resolved received', data);
        alertResolvedReceived = true;
    });

    try {
        const uniqueId = Date.now();
        // 2. Register/Login Tourist
        const touristEmail = `tourist_${uniqueId}@test.com`;
        const touristUsername = `TouristUser_${uniqueId}`;
        console.log(`Registering tourist: ${touristEmail}`);
        const touristRes = await axios.post(`${API_URL}/auth/register`, {
            username: touristUsername,
            email: touristEmail,
            password: 'password123',
            role: 'tourist'
        });
        const touristToken = touristRes.data.token;
        console.log('Tourist registered and logged in');

        // 3. Register/Login Admin
        const adminEmail = `admin_${uniqueId}@test.com`;
        const adminUsername = `AdminUser_${uniqueId}`;
        console.log(`Registering admin: ${adminEmail}`);
        const adminRes = await axios.post(`${API_URL}/auth/register`, {
            username: adminUsername,
            email: adminEmail,
            password: 'password123',
            role: 'admin'
        });
        const adminToken = adminRes.data.token;
        console.log('Admin registered and logged in');

        // 4. Update Location (Tourist)
        console.log('Sending location update...');
        await axios.post(`${API_URL}/tracking/update-location`, {
            coordinates: { latitude: 40.7128, longitude: -74.0060 }
        }, {
            headers: { Authorization: `Bearer ${touristToken}` }
        });

        await sleep(1000);
        if (locationUpdateReceived) {
            console.log('SUCCESS: Location update verified');
        } else {
            console.error('FAILURE: Location update NOT received');
        }

        // 5. Trigger SOS (Tourist)
        console.log('Triggering SOS...');
        const sosRes = await axios.post(`${API_URL}/alerts/trigger`, {
            location: { latitude: 40.7128, longitude: -74.0060 },
            type: 'Other'
        }, {
            headers: { Authorization: `Bearer ${touristToken}` }
        });
        const alertId = sosRes.data._id;

        await sleep(1000);
        if (alertReceived) {
            console.log('SUCCESS: SOS Alert verified');
        } else {
            console.error('FAILURE: SOS Alert NOT received');
        }

        // 6. Resolve SOS (Admin)
        console.log('Resolving SOS...');
        await axios.put(`${API_URL}/alerts/resolve/${alertId}`, {}, {
            headers: { Authorization: `Bearer ${adminToken}` }
        });

        await sleep(1000);
        if (alertResolvedReceived) {
            console.log('SUCCESS: Alert resolution verified');
        } else {
            console.error('FAILURE: Alert resolution NOT received');
        }

    } catch (error) {
        console.error('Verification failed:', error.response ? error.response.data : error.message);
    } finally {
        socket.disconnect();
        process.exit();
    }
};

runVerification();
