import { useState, useEffect, useMemo } from 'react';
import { AuthContext } from './AuthContextValues';
import axios from 'axios';

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Memoize api instance to prevent infinite re-renders
    const api = useMemo(() => axios.create({
        baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5050',
        withCredentials: true,
    }), []);

    useEffect(() => {
        const checkUser = async () => {
            try {
               const res = await api.get('/auth/me');
               setUser(res.data);
            } catch {
               setUser(null);
            }
            setLoading(false);
        };
        checkUser();
    }, [api]);

    const login = async (username, password) => {
        const res = await api.post('/auth/login', { username, password });
        setUser(res.data.user);
        return res.data;
    };

    const register = async (username, password) => {
        await api.post('/auth/register', { username, password });
    };

    const logout = async () => {
        await api.post('/auth/logout');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading, api }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
