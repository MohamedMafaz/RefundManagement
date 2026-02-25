import React, { createContext, useContext, useState, useEffect } from 'react';
import initialUsers from '../data/users.json';

interface User {
  username: string;
  displayName: string;
  role: string;
  password?: string;
}

interface AuthContextType {
  user: User | null;
  login: (username: string, password?: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => Promise<boolean>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load users from localStorage or initial JSON
    const savedUsers = localStorage.getItem('refund_system_users');
    if (savedUsers) {
      setUsers(JSON.parse(savedUsers));
    } else {
      setUsers(initialUsers);
      localStorage.setItem('refund_system_users', JSON.stringify(initialUsers));
    }

    const savedUser = localStorage.getItem('refund_admin_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (username: string, password?: string): Promise<boolean> => {
    const lowerUsername = username.toLowerCase();
    const foundUser = users.find(u => u.username.toLowerCase() === lowerUsername);
    
    // For now, if no password provided (old login style), just matching username
    // But if password is in JSON, we can check it if we want to be strict
    if (foundUser) {
      if (password && foundUser.password !== password) return false;
      
      const { password: _, ...userWithoutPassword } = foundUser;
      setUser(userWithoutPassword as User);
      localStorage.setItem('refund_admin_user', JSON.stringify(userWithoutPassword));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('refund_admin_user');
  };

  const updateProfile = async (updates: Partial<User>): Promise<boolean> => {
    if (!user) return false;

    const updatedUsers = users.map(u => 
      u.username === user.username ? { ...u, ...updates } : u
    );

    setUsers(updatedUsers);
    localStorage.setItem('refund_system_users', JSON.stringify(updatedUsers));

    const updatedUser = updatedUsers.find(u => u.username === (updates.username || user.username));
    if (updatedUser) {
      const { password: _, ...userWithoutPassword } = updatedUser;
      setUser(userWithoutPassword as User);
      localStorage.setItem('refund_admin_user', JSON.stringify(userWithoutPassword));
    }
    
    return true;
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateProfile, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
