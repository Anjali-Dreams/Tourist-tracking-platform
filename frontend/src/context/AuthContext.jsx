import { createContext, useState, useEffect } from 'react';
import axios from 'axios';

import { API_URL } from '../config';

// Configure axios to send credentials (cookies)
axios.defaults.withCredentials = true;

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // On mount: try to restore session from localStorage, then verify cookie
    useEffect(() => {
        const restoreSession = async () => {
            const storedUser = localStorage.getItem('user');
            if (storedUser) {
                const parsed = JSON.parse(storedUser);
                setUser(parsed);
                setLoading(false);
                return;
            }

            // Try cookie-based auto-login
            try {
                const { data } = await axios.get(`${API_URL}/api/auth/me`);
                localStorage.setItem('user', JSON.stringify(data));
                setUser(data);
            } catch (error) {
                // No valid session
            } finally {
                setLoading(false);
            }
        };

        restoreSession();
    }, []);

    const login = async (email, password) => {
        try {
            const { data } = await axios.post(`${API_URL}/api/auth/login`, {
                email,
                password,
            });
            localStorage.setItem('user', JSON.stringify(data));
            setUser(data);
            return { success: true, user: data };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Login failed',
            };
        }
    };

    const register = async (userData) => {
        try {
            const { data } = await axios.post(
                `${API_URL}/api/auth/register`,
                userData
            );
            localStorage.setItem('user', JSON.stringify(data));
            setUser(data);
            return { success: true, user: data };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Registration failed',
            };
        }
    };

    const logout = async () => {
        try {
            await axios.post(`${API_URL}/api/auth/logout`);
        } catch (error) {
            // Ignore server errors on logout
        }
        localStorage.removeItem('user');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;
