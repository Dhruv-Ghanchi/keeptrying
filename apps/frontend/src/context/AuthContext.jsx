import { createContext, useContext, useState, useEffect } from 'react';
import { userManager, login as loginAPI, logout as logoutAPI } from '../auth/oidcService.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const oidcUser = await userManager.getUser();
        if (oidcUser && !oidcUser.expired) {
          setUser(oidcUser.profile);
          setRoles(oidcUser.profile.realm_access?.roles || []);
        } else {
          setUser(null);
          setRoles([]);
        }
      } catch (err) {
        console.error("Error getting user from Keycloak", err);
      } finally {
        setLoading(false);
      }
    };
    initAuth();

    const onUserLoaded = (loadedUser) => {
      setUser(loadedUser.profile);
      setRoles(loadedUser.profile.realm_access?.roles || []);
    };

    const onUserUnloaded = () => {
      setUser(null);
      setRoles([]);
    };

    userManager.events.addUserLoaded(onUserLoaded);
    userManager.events.addUserUnloaded(onUserUnloaded);

    return () => {
      userManager.events.removeUserLoaded(onUserLoaded);
      userManager.events.removeUserUnloaded(onUserUnloaded);
    };
  }, []);

  const isAdmin = roles.includes('admin');
  const isUser = roles.includes('user');

  const value = {
    user,
    setUser,
    roles,
    isAdmin,
    isUser,
    loading,
    error: null,
    isAuthenticated: !!user,
    login: loginAPI,
    logout: logoutAPI,
    signup: loginAPI,
    clearError: () => {},
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
