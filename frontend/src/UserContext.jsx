import React, { createContext, useState, useEffect, useContext } from 'react';

const UserContext = createContext();

export const UserProvider = ({ children }) => {
    const [userData, setUserData] = useState(() => {
        // Load user data from localStorage on initial load
        const saved = localStorage.getItem('userData');
        return saved ? JSON.parse(saved) : null;
    });

    // Save to localStorage whenever userData changes
    useEffect(() => {
        if (userData) {
            localStorage.setItem('userData', JSON.stringify(userData));
        } else {
            localStorage.removeItem('userData');
        }
    }, [userData]);

    const setUser = (data) => {
        setUserData(data);
    };

    const updateCategory = (category) => {
        if (userData) {
            const updatedUser = { ...userData, category };
            setUserData(updatedUser);
            localStorage.setItem('userData', JSON.stringify(updatedUser));
        }
    };

    const clearUser = () => {
        setUserData(null);
        localStorage.removeItem('userData');
    };

    return (
        <UserContext.Provider value={{
            user: userData,
            setUser,
            updateCategory,
            clearUser
        }}>
            {children}
        </UserContext.Provider>
    );
};

export const useUser = () => {
    const context = useContext(UserContext);
    if (!context) {
        throw new Error('useUser must be used within a UserProvider');
    }
    return context;
};