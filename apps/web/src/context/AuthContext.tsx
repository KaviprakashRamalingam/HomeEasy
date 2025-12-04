import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

interface User {
    id: string;
    email: string;
    name: string;
    householdId?: string;
}

interface Household {
    id: string;
    name: string;
    role: string;
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    selectedHousehold: Household | null;
    households: Household[];
    login: (token: string, user: User) => void;
    logout: () => void;
    selectHousehold: (household: Household) => void;
    refreshHouseholds: () => Promise<void>;
    isAuthenticated: boolean;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [selectedHousehold, setSelectedHousehold] = useState<Household | null>(null);
    const [households, setHouseholds] = useState<Household[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const refreshHouseholds = async () => {
        if (!token) return;
        try {
            const response = await axios.get('http://localhost:3001/api/households');
            const fetchedHouseholds = response.data;
            setHouseholds(fetchedHouseholds);

            // Validate selectedHousehold
            if (selectedHousehold) {
                const isValid = fetchedHouseholds.find((h: Household) => h.id === selectedHousehold.id);
                if (!isValid) {
                    setSelectedHousehold(null);
                    localStorage.removeItem('selectedHousehold');
                }
            }

            // Auto-select if only one household and none selected (or just cleared)
            if (fetchedHouseholds.length === 1 && (!selectedHousehold || !fetchedHouseholds.find((h: Household) => h.id === selectedHousehold?.id))) {
                setSelectedHousehold(fetchedHouseholds[0]);
                localStorage.setItem('selectedHousehold', JSON.stringify(fetchedHouseholds[0]));
            }
        } catch (error) {
            console.error('Failed to fetch households', error);
        }
    };

    useEffect(() => {
        const storedToken = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');
        const storedHousehold = localStorage.getItem('selectedHousehold');

        if (storedToken && storedUser) {
            setToken(storedToken);
            setUser(JSON.parse(storedUser));
            axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;

            if (storedHousehold) {
                setSelectedHousehold(JSON.parse(storedHousehold));
            }

            // Fetch households in background
            refreshHouseholds();
        }
        setIsLoading(false);
    }, []);

    // Refresh households when token changes
    useEffect(() => {
        if (token) {
            refreshHouseholds();
        } else {
            setHouseholds([]);
            setSelectedHousehold(null);
        }
    }, [token]);

    const login = (newToken: string, newUser: User) => {
        setToken(newToken);
        setUser(newUser);
        localStorage.setItem('token', newToken);
        localStorage.setItem('user', JSON.stringify(newUser));
        axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
        // refreshHouseholds will be triggered by token change
    };

    const logout = () => {
        setToken(null);
        setUser(null);
        setSelectedHousehold(null);
        setHouseholds([]);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('selectedHousehold');
        delete axios.defaults.headers.common['Authorization'];
    };

    const selectHousehold = (household: Household) => {
        console.log('AuthContext: selectHousehold called with', household);
        setSelectedHousehold(household);
        localStorage.setItem('selectedHousehold', JSON.stringify(household));
    };

    return (
        <AuthContext.Provider value={{
            user,
            token,
            selectedHousehold,
            households,
            login,
            logout,
            selectHousehold,
            refreshHouseholds,
            isAuthenticated: !!token,
            isLoading
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
