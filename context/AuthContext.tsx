import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authService } from '../services/authService';

interface AuthContextType {
    user: any | null;
    login: (userData: any) => Promise<void>;
    logout: () => Promise<void>;
    updateUser: (updates: any) => Promise<void>;
    loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<any | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const initAuth = async () => {
            try {
                // Initialize the mock DB from AsyncStorage (persists edits)
                await authService.init();

                // Check if user is already logged in
                const userData = await AsyncStorage.getItem('truber_user');
                if (userData) {
                    setUser(JSON.parse(userData));
                }
            } catch (e) {
                console.error("Failed to initialize auth", e);
            } finally {
                setLoading(false);
            }
        };

        initAuth();
    }, []);

    const login = async (userData: any) => {
        setUser(userData);
        await AsyncStorage.setItem('truber_user', JSON.stringify(userData));
    };

    const logout = async () => {
        setUser(null);
        await AsyncStorage.removeItem('truber_user');
    };

    const updateUser = async (updates: any) => {
        const updatedUser = { ...user, ...updates };
        setUser(updatedUser);
        await AsyncStorage.setItem('truber_user', JSON.stringify(updatedUser));
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, updateUser, loading }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within AuthProvider');
    return context;
};
