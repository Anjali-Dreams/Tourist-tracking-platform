require('dotenv').config();
const axios = require('axios');
const io = require('socket.io-client');

const SOCKET_URL = process.env.SOCKET_URL || 'http://localhost:5000';
const API_URL = `${SOCKET_URL}/api`;

const runTest = async () => {
    const socket = io(SOCKET_URL);
    socket.on('alert-new', (data) => {
        console.log('ALERT-NEW RECEIVED:', JSON.stringify(data, null, 2));
    });

    try {
        const uniqueId = Date.now();
        const touristRes = await axios.post(`${API_URL}/auth/register`, {
            username: `Tourist_${uniqueId}`,
            email: `tourist_${uniqueId}@test.com`,
            password: 'password123',
            role: 'tourist'
        });
        const token = touristRes.data.token;

        console.log('Triggering SOS...');
        await axios.post(`${API_URL}/alerts/trigger`, {
            location: { latitude: 12.3456, longitude: 78.9012 },
            type: 'Medical'
        }, {
            headers: { Authorization: `Bearer ${token}` }
        });

        setTimeout(() => {
            socket.disconnect();
            process.exit();
        }, 2000);
    } catch (error) {
        console.error('Test failed:', error.message);
        process.exit(1);
    }
};

runTest();
