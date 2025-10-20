import React, { createContext, useState, useEffect, useContext } from 'react';
import api from './api/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [token, setToken] = useState(localStorage.getItem('token'));

    // Set authorization header
    useEffect(() => {
        if (token) {
            api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        } else {
            delete api.defaults.headers.common['Authorization'];
        }
    }, [token]);

    // Check auth and get user data on app load
    useEffect(() => {
        const checkAuth = async () => {
            const token = localStorage.getItem('token');

            if (token) {
                setToken(token);
                api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

                // Try to get user data from localStorage first (from registration)
                const savedUser = localStorage.getItem('user');
                if (savedUser) {
                    try {
                        const userData = JSON.parse(savedUser);
                        setUser(userData);
                        console.log("Loaded user from localStorage:", userData);
                    } catch (error) {
                        console.error("Error parsing saved user:", error);
                    }
                }

                // Then try to get from API if available
                try {
                    const response = await api.get('auth/user/').catch(() => null);
                    if (response && response.data) {
                        console.log("Loaded user from API:", response.data);
                        setUser(response.data);
                        localStorage.setItem('user', JSON.stringify(response.data));
                    }
                } catch (error) {
                    console.log("No user API endpoint, using localStorage data");
                }
            }
            setLoading(false);
        };

        checkAuth();
    }, []);

    // Register user
    const registerUser = async (username, email, password, category = "Other") => {
        try {
            console.log("Registering with category:", category);

            const response = await api.post('auth/register/', {
                username,
                email,
                password,
                password2: password,
                category,
            });

            if (response.status === 201) {
                // Create user object with category
                const userData = {
                    username: username,
                    email: email,
                    category: category,
                };

                console.log("Setting user after registration:", userData);

                // Store in both state and localStorage
                setUser(userData);
                localStorage.setItem('user', JSON.stringify(userData));

                return true;
            }
            return false;
        } catch (error) {
            console.error('Registration error:', error.response?.data || error.message);
            return false;
        }
    };

    // Login user
    const loginUser = async (username, password) => {
        try {
            const response = await api.post('auth/login/', {
                username,
                password,
            });

            if (response.status === 200) {
                const data = response.data;
                localStorage.setItem('token', data.access);
                setToken(data.access);
                api.defaults.headers.common['Authorization'] = `Bearer ${data.access}`;

                // Create user object - try to get category from response
                const userData = {
                    username: data.username || username,
                    email: data.email || '',
                    category: data.category || 'Other',
                };

                console.log("Setting user after login:", userData);

                // Store in both state and localStorage
                setUser(userData);
                localStorage.setItem('user', JSON.stringify(userData));

                return true;
            }
            return false;
        } catch (error) {
            console.error('Login error:', error.response?.data || error.message);
            return false;
        }
    };

    // Logout user
    const logoutUser = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
        delete api.defaults.headers.common['Authorization'];
    };

    const isAuthenticated = () => {
        return !!user && !!token;
    };

    const contextValue = {
        user,
        token,
        loading,
        registerUser,
        loginUser,
        logoutUser,
        isAuthenticated,
    };

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export { AuthContext };