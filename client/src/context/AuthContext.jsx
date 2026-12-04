import { createContext, useContext, useEffect, useState } from 'react';
import * as authService from '../api/authService';
import { LOGOUT_EVENT } from '../api/axiosClient';

// CONTEXT = a way to share data (the logged-in user) with every component
// without passing it down as props through every level.
export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Start with the user from the stored token (so a page refresh keeps you logged in).
  const [user, setUser] = useState(() => authService.getCurrentUser());

  // When the Axios interceptor sees a 401 it fires LOGOUT_EVENT -> clear the user here.
  useEffect(() => {
    const onLogout = () => setUser(null);
    window.addEventListener(LOGOUT_EVENT, onLogout);
    return () => window.removeEventListener(LOGOUT_EVENT, onLogout); // clean up on unmount
  }, []);

  const login = async (email, password) => {
    const loggedIn = await authService.login(email, password);
    setUser(loggedIn);
    return loggedIn;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const value = {
    user,
    isTeacher: user?.role === 'Teacher', // decides which buttons are shown
    login,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Small helper so components can write: const { user, isTeacher } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
