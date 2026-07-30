import { createContext, useContext } from 'react';

const AuthContext = createContext(null);

const GUEST_USER = { _id: 'guest', username: 'Guest', email: 'guest@taskflow.local' };

export function AuthProvider({ children }) {
  return (
    <AuthContext.Provider value={{ user: GUEST_USER, loading: false }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);