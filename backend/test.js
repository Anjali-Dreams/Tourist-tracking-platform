require('dotenv').config();
const API_URL = process.env.API_URL || 'http://localhost:5000/api';

fetch(`${API_URL}/guide/search-destination`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ searchQuery: 'Paris' })
}).then(res => res.text()).then(text => console.log('RESPONSE:', text)).catch(err => console.error(err));
